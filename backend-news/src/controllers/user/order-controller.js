const Notifications = require("../../models/Notification");
const Products = require("../../models/Product");
const Orders = require("../../models/Order");
const Coupons = require("../../models/CouponCode");
const User = require("../../models/User");
const CourierInfo = require("../../models/CourierInfo");
const fs = require("fs");
const path = require("path");
const {
  validateCouponForModule,
  calculateDiscount,
  markCouponUsed,
} = require("../../utils/coupon-util");

const crypto = require("crypto");
const Settings = require("../../models/Settings");
const { sendEmail } = require("../../utils/mailer-util");
function isExpired(expirationDate) {
  const currentDateTime = new Date();
  return currentDateTime >= new Date(expirationDate);
}
function generateOrderNumber() {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let orderNumber = "";

  orderNumber += alphabet.charAt(Math.floor(Math.random() * alphabet.length));

  for (let i = 0; i < 6; i++) {
    orderNumber += Math.floor(Math.random() * 10);
  }

  return orderNumber;
}
function readHTMLTemplate() {
  const htmlFilePath = path.join(
    process.cwd(),
    "src/email-templates",
    "order.html"
  );
  return fs.readFileSync(htmlFilePath, "utf8");
}

const escapeHtml = (value) =>
  String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const safeHttpUrl = (url) => {
  try {
    const parsed = new URL(String(url));
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return parsed.toString();
    }
  } catch (_) {}
  return "";
};

/*  Create Order */
const createOrder = async (req, res) => {
  try {
    const {
      items,
      user,
      paymentMethod,
      paymentId,
      orderId: razorpayOrderId,
      signature: razorpaySignature,
      couponCode,
      totalItems,
      shipping: shippingFee,
      description,
      courierName,
      trackingId,
      trackingLink,
    } = req.body;
    const currency = "INR";
    const conversionRate = 1;

    if (!user || !user.email) {
      return res
        .status(400)
        .json({ success: false, message: "Customer details and email are required." });
    }

    const existingUser = await User.findOne({ email: user.email });

    if (existingUser?.role === "admin" || existingUser?.role === "vendor") {
      return res.status(403).json({
        success: false,
        message: "Admins and Vendors are not allowed to place orders.",
      });
    }

    if (!items || !items.length) {
      return res
        .status(400)
        .json({ success: false, message: "Please Provide Item(s)" });
    }

    // Verify Razorpay payment signature BEFORE decrementing stock or creating order
    if (String(paymentMethod || "").toLowerCase() === "razorpay") {
      if (!razorpayOrderId || !paymentId || !razorpaySignature) {
        return res.status(400).json({
          success: false,
          message: "Missing Razorpay payment verification parameters.",
        });
      }

      const settings = await Settings.findOne({}).lean();
      const razorpayKeySecret =
        settings?.general?.razorpay?.keySecret || process.env.RAZORPAY_KEY_SECRET;
      if (!razorpayKeySecret) {
        return res.status(500).json({
          success: false,
          message: "Razorpay credentials are not configured.",
        });
      }

      const expectedSig = crypto
        .createHmac("sha256", razorpayKeySecret)
        .update(`${razorpayOrderId}|${paymentId}`)
        .digest("hex");
      const expBuf = Buffer.from(expectedSig, "utf8");
      const recBuf = Buffer.from(String(razorpaySignature), "utf8");
      if (expBuf.length !== recBuf.length || !crypto.timingSafeEqual(expBuf, recBuf)) {
        return res.status(400).json({
          success: false,
          message: "Invalid Razorpay payment signature.",
        });
      }
    }

    const products = await Products.find({
      _id: { $in: items.map((item) => item.pid) },
    });

    const updatedItems = await Promise.all(
      items.map(async (item) => {
        const qty = Number(item.quantity);
        if (!Number.isInteger(qty) || qty <= 0) {
          throw new Error("Item quantity must be a positive integer");
        }

        const product = products.find((p) => p._id.toString() === String(item.pid));
        if (!product) {
          throw new Error(`Product not found: ${item.name || item.pid}`);
        }

        let price = Number(product.salePrice ?? product.price) || 0;
        let updatedProduct;

        if (!product.variants || product.variants.length === 0) {
          if (product.stockQuantity < qty) {
            throw new Error(`Not enough stock for product: ${product.name}`);
          }

          updatedProduct = await Products.findOneAndUpdate(
            { _id: item.pid, stockQuantity: { $gte: qty } },
            {
              $inc: {
                stockQuantity: -qty,
                sold: qty,
              },
            },
            { new: true, runValidators: true }
          ).exec();
          if (!updatedProduct) {
            throw new Error(`Not enough stock for product: ${product.name}`);
          }
        } else {
          const variantIndex = product.variants.findIndex(
            (v) => v._id.toString() === String(item.variantId)
          );
          if (variantIndex === -1) {
            throw new Error(`Variant not found for product: ${product.name}`);
          }

          const variant = product.variants[variantIndex];
          price = Number(variant.salePrice ?? variant.price ?? product.salePrice ?? product.price) || 0;

          if (variant.stockQuantity < qty) {
            throw new Error(
              `Not enough stock for ${product.name} - ${variant.name}`
            );
          }

          updatedProduct = await Products.findOneAndUpdate(
            { _id: item.pid, "variants._id": item.variantId, "variants.stockQuantity": { $gte: qty } },
            {
              $inc: {
                "variants.$.stockQuantity": -qty,
                sold: qty,
              },
            },
            { new: true, runValidators: true }
          ).exec();
          if (!updatedProduct) {
            throw new Error(
              `Not enough stock for ${product.name} - ${variant.name}`
            );
          }
        }

        const total = price * qty;

        return {
          ...item,
          quantity: qty,
          name: product.name,
          price: Number(product.price) || price,
          salePrice: price,
          subtotal: total,
          total,
          shop: product.shop,
          imageUrl: item.image || product.images?.[0]?.url || "",
        };
      })
    );

    const grandTotal = updatedItems.reduce(
      (acc, item) => acc + item.total,
      0
    );
    const cleanShipping = Number.isFinite(Number(shippingFee))
      ? Math.max(0, Number(shippingFee))
      : 0;
    let discount = 0;

    if (couponCode) {
      // Module-aware, server-side validation (exists / active / expiry /
      // usage rules / appliesTo). Discount is always calculated here from
      // the coupon document + server-known grandTotal - never trusted
      // from the client.
      const { valid, message, coupon: couponData } =
        await validateCouponForModule(couponCode, "product");

      if (!valid) {
        return res.status(400).json({ success: false, message });
      }

      discount = calculateDiscount(couponData, grandTotal);
    }

    const discountedTotal = Math.max(0, grandTotal - discount);

    const orderNo = await generateOrderNumber();
    const orderCreated = await Orders.create({
      paymentMethod,
      paymentId,
      discount,
      currency,
      description: description || "",
      conversionRate,
      total: discountedTotal + cleanShipping,
      subTotal: grandTotal,
      shipping: cleanShipping,
      items: updatedItems.map(({ image, ...others }) => ({
        image,
        ...others,
      })),
      user: existingUser ? { ...user, _id: existingUser._id } : user,
      totalItems: totalItems || updatedItems.reduce((acc, item) => acc + item.quantity, 0),
      orderNo,
      status: "pending",
      courierName,
      trackingId,
      trackingLink,
    });

    if (couponCode) {
      await markCouponUsed(couponCode, user.email);
    }

    if (existingUser) {
      await User.findByIdAndUpdate(existingUser._id, {
        $push: { orders: orderCreated._id },
      });
    }

    await Notifications.create({
      opened: false,
      title: `${user.firstName} ${user.lastName} placed an order from ${user.city}.`,
      paymentMethod,
      orderId: orderCreated._id,
      city: user.city,
      cover: user?.cover?.url || "",
    });

    try {
      let htmlContent = readHTMLTemplate();

      htmlContent = htmlContent.replace(
        /{{recipientName}}/g,
        escapeHtml(`${user.firstName || ""} ${user.lastName || ""}`.trim())
      );

      let itemsHtml = "";
      updatedItems.forEach((item) => {
        const subtotal = item.total.toFixed(2);
        const safeImg = escapeHtml(safeHttpUrl(item.imageUrl));
        itemsHtml += `
        <tr>
          <td>
            ${safeImg ? `<img src="${safeImg}" alt="${escapeHtml(item.name)}" class="product-image">` : ""}
          </td>
          <td class="product-name">${escapeHtml(item.name)}</td>         
          <td>${escapeHtml(item.sku || "N/A")}</td>
          <td>${item.quantity}</td>
          <td>₹${subtotal}</td>
        </tr>
      `;
      });

      htmlContent = htmlContent.replace(/{{items}}/g, itemsHtml);
      htmlContent = htmlContent.replace(/{{grandTotal}}/g, orderCreated.total || 0);
      htmlContent = htmlContent.replace(/{{Shipping}}/g, orderCreated.shipping || 0);
      htmlContent = htmlContent.replace(/{{subTotal}}/g, orderCreated.subTotal || orderCreated.total);

      await sendEmail(user.email, "Your Order Confirmation", htmlContent);
    } catch (emailErr) {
      console.warn("[Order] Confirmation email failed:", emailErr.message);
    }

    return res.status(201).json({
      success: true,
      message: "Order Placed",
      orderId: orderCreated._id,
      data: { orderId: orderCreated._id, orderNo },
      orderNo,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};
/*  Get Order by ID */
const getOrderById = async (req, res) => {
  try {
    const id = req.params.id;
    const orderGet = await Orders.findById(id);

    if (!orderGet) {
      return res
        .status(404)
        .json({ success: false, message: "Order Not Found" });
    }
    const courierInfo = await CourierInfo.find({ orderId: id });

    return res.status(200).json({
      success: true,
      data: orderGet,
      courierInfo,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  createOrder,
  getOrderById,
};