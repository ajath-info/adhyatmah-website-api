const mongoose = require("mongoose");
const User = require("../../models/User");
const Order = require("../../models/Order");
const Shop = require("../../models/Shop");
const Address = require("../../models/Address");
const Booking = require("../../models/Booking");
const { getSellerVendorIds } = require("../../utils/shop-util");

const normalizeAddrKey = (street, city, state, zip, country) =>
  [street, city, state, zip, country]
    .map((v) => String(v || "").trim().toLowerCase().replace(/\s+/g, " "))
    .join("|");

const collectDerivedAddresses = (orders = [], bookings = [], savedAddresses = []) => {
  const seen = new Set(
    savedAddresses.map((a) =>
      normalizeAddrKey(a.address1, a.city, a.province, a.zip, a.country)
    )
  );
  const derived = [];

  const pushIfNew = (entry) => {
    const street = String(entry.street || "").trim();
    const city = String(entry.city || "").trim();
    if (!street && !city) return;
    const key = normalizeAddrKey(street, city, entry.state, entry.zip, entry.country);
    if (seen.has(key)) return;
    seen.add(key);
    derived.push({ ...entry, key });
  };

  for (const b of bookings) {
    const addr = b?.address;
    if (!addr) continue;
    pushIfNew({
      source: "Booking",
      ref: b.bookingID || String(b._id),
      label: addr.addressType || "Booking Address",
      street: addr.streetAddress || "",
      landmark: addr.landmark || "",
      city: addr.city || "",
      state: addr.state || "",
      zip: addr.zip || "",
      country: addr.country || "",
      createdAt: b.createdAt,
    });
  }

  for (const o of orders) {
    const ship = o?.user?.shippingAddress;
    if (ship && (ship.address || ship.city)) {
      pushIfNew({
        source: "Order Shipping",
        ref: o.orderNo || String(o._id),
        label: "Shipping Address",
        firstName: ship.firstName || "",
        lastName: ship.lastName || "",
        street: ship.address || "",
        city: ship.city || "",
        state: ship.state || "",
        zip: ship.zip || "",
        country: ship.country || "",
        createdAt: o.createdAt,
      });
    }
    const u = o?.user;
    if (u && (u.address || u.city)) {
      pushIfNew({
        source: "Order",
        ref: o.orderNo || String(o._id),
        label: "Order Address",
        firstName: u.firstName || "",
        lastName: u.lastName || "",
        phone: u.phone || "",
        street: u.address || "",
        city: u.city || "",
        state: u.state || "",
        zip: u.zip || "",
        country: u.country || "",
        createdAt: o.createdAt,
      });
    }
  }

  return derived.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
};

const getUsersByAdmin = async (req, res) => {
  try {
    let { limit = 10, page = 1, search = "", role } = req.query;

    limit = Number(limit);
    page = Number(page);
    const skip = limit * (page - 1);

    const andConditions = [];

    // 🔍 Search
    if (search?.trim()) {
      andConditions.push({
        $or: [
          { firstName: { $regex: search.trim(), $options: "i" } },
          { lastName: { $regex: search.trim(), $options: "i" } },
          { email: { $regex: search.trim(), $options: "i" } },
        ],
      });
    }

    //  Role filter (HARD FIX)
    if (role?.trim()) {
      if (role === "admin") {
        andConditions.push({
          role: { $in: ["admin", "super-admin"] },
        });
      } else {
        andConditions.push({
          role: role.trim(),
        });
        // Product Sellers (Sell Products flow) have their own dedicated
        // "Shops" admin section now, so keep them out of the Vendors list.
        if (role.trim() === "vendor") {
          const sellerVendorIds = await getSellerVendorIds();
          if (sellerVendorIds.length > 0) {
            andConditions.push({
              _id: { $nin: sellerVendorIds },
            });
          }
        }
      }
    } else {
      // Default Users list should not include vendors — vendors have their
      // own dedicated listing (role=vendor is passed explicitly there).
      andConditions.push({
        role: { $ne: "vendor" },
      });
    }

    const query = andConditions.length ? { $and: andConditions } : {};

    const totalUserCounts = await User.countDocuments(query);

    const users = await User.find(query)
      .select("-password -otp")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    const usersWithOrders = await Promise.all(
      users.map(async (user) => {
        const orderCount = await Order.countDocuments({
          $or: [{ "user._id": user._id }, { "user._id": String(user._id) }],
        });
        return { ...user, totalOrders: orderCount };
      })
    );

    return res.status(200).json({
      success: true,
      data: usersWithOrders,
      page: page,
      totalPages: Math.ceil(totalUserCounts / limit),
      count: Math.ceil(totalUserCounts / limit),
      total: totalUserCounts,
      currentPage: page,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

/*  Get orders of a user managed by admin */
const getUserOrdersByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const { limit = 10, page = 1 } = req.query;
    const skip = parseInt(limit) * (parseInt(page) - 1) || 0;

    const currentUser = await User.findById(id).select("-password -otp").lean();
    if (!currentUser) {
      return res
        .status(404)
        .json({ success: false, message: "User Not Found" });
    }

    let shop = null;
    if (currentUser.shop) {
      shop = await Shop.findById(currentUser.shop).lean();
    } else if (currentUser.role === "vendor") {
      shop = await Shop.findOne({ vendor: id }).lean();
    }

    const userIdMatch = mongoose.Types.ObjectId.isValid(id)
      ? { $or: [{ "user._id": new mongoose.Types.ObjectId(id) }, { "user._id": String(id) }] }
      : { "user._id": String(id) };

    const totalOrders = await Order.countDocuments(userIdMatch);
    const [orders, savedAddresses, allOrderAddrs, allBookingAddrs] = await Promise.all([
      Order.find(userIdMatch, null, {
        skip: skip,
        limit: parseInt(limit),
      }).sort({
        createdAt: -1,
      }),
      Address.find({ customer: id })
        .sort({ isDefault: -1, createdAt: -1 })
        .lean(),
      Order.find(userIdMatch)
        .select("user orderNo createdAt")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      Booking.find({ customer: id })
        .select("address bookingID createdAt")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
    ]);

    const derivedAddresses = collectDerivedAddresses(
      allOrderAddrs,
      allBookingAddrs,
      savedAddresses
    );

    return res.status(200).json({
      success: true,
      user: {
        ...currentUser,
        shop,
      },
      savedAddresses,
      derivedAddresses,
      orders,
      count: Math.ceil(totalOrders / parseInt(limit)),
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

/*  Update a user's role by admin */
const updateUserRoleByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const userToUpdate = await User.findById(id);

    if (!userToUpdate) {
      return res
        .status(404)
        .json({ success: false, message: "User Not Found." });
    }

    if (userToUpdate.role === "super-admin") {
      return res.status(403).json({
        success: false,
        message: "Cannot Change The Role Of A Super Admin.",
      });
    }

    const newRole = userToUpdate.role === "user" ? "admin" : "user";
    // 🚫 Vendor cannot become Admin
    if (userToUpdate.role === "vendor" && newRole === "admin") {
      return res.status(403).json({
        success: false,
        message: "A vendor cannot be assigned as admin.",
      });
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { role: newRole },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: `${updatedUser.firstName} Is Now ${newRole}.`,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

/*  Update a user's status by admin */
const updateUserStatusByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const userToUpdate = await User.findById(id);

    if (!userToUpdate) {
      return res
        .status(404)
        .json({ success: false, message: "User Not Found." });
    }

    // Prevent deactivating super-admins
    if (
      userToUpdate.role === "super-admin" &&
      userToUpdate.status === "active"
    ) {
      return res.status(403).json({
        success: false,
        message: "Cannot deactivate a Super Admin.",
      });
    }

    // Toggle status: active <-> inactive
    const newStatus = userToUpdate.status === "active" ? "inactive" : "active";

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { status: newStatus },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: `${updatedUser.firstName} is now ${newStatus}.`,
      data: {
        _id: updatedUser._id,
        status: updatedUser.status,
        firstName: updatedUser.firstName,
      },
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

/*  Update a user's details (and linked Shop, if any) by admin  */
const updateUserDetailsByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const userToUpdate = await User.findById(id);

    if (!userToUpdate) {
      return res
        .status(404)
        .json({ success: false, message: "User Not Found." });
    }

    // Explicit allowlist — role/status/password/referral_code/internal fields
    // can never be overwritten from this endpoint.
    const ALLOWED_KEYS = [
      "firstName",
      "lastName",
      "phone",
      "gender",
      "dateOfBirth",
      "occupation",
      "maritalStatus",
      "about",
      "experience",
      "language",
      "gotra",
      "pravar",
      "veda",
      "shakha",
      "pankti",
      "sutra",
      "aadhar",
      "address",
      "city",
      "state",
      "country",
      "zip",
      "emergencyContact",
    ];
    const allowedFields = {};
    const unsetFields = {};
    for (const key of ALLOWED_KEYS) {
      if (req.body[key] === undefined) continue;
      const val = req.body[key];
      if (["gender", "maritalStatus", "dateOfBirth"].includes(key) && (val === "" || val === null)) {
        unsetFields[key] = "";
      } else if (key === "emergencyContact" && val && typeof val === "object") {
        allowedFields.emergencyContact = {
          name: String(val.name || "").trim(),
          phone: String(val.phone || "").trim(),
          relationship: String(val.relationship || "").trim(),
        };
      } else if (typeof val === "string") {
        allowedFields[key] = val.trim();
      } else {
        allowedFields[key] = val;
      }
    }

    // Email is allowed to change, but must stay valid and unique.
    if (req.body.email !== undefined) {
      const normalizedEmail = String(req.body.email || "").trim().toLowerCase();
      if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        return res
          .status(400)
          .json({ success: false, message: "Please provide a valid email address." });
      }
      if (normalizedEmail !== String(userToUpdate.email || "").toLowerCase()) {
        const emailTaken = await User.findOne({
          email: normalizedEmail,
          _id: { $ne: id },
        }).lean();
        if (emailTaken) {
          return res
            .status(400)
            .json({ success: false, message: "Email is already in use." });
        }
        allowedFields.email = normalizedEmail;
      }
    }

    const updateDoc = { $set: allowedFields };
    if (Object.keys(unsetFields).length > 0) {
      updateDoc.$unset = unsetFields;
    }

    const updatedUser = await User.findByIdAndUpdate(id, updateDoc, {
      new: true,
      runValidators: true,
    }).select("-password");

    // Keep the linked Shop's mirrored personal/spiritual fields in sync,
    // the same way the Shop-edit page keeps the User in sync.
    if (updatedUser?.shop) {
      const shopUpdate = {};
      if (allowedFields.firstName !== undefined) shopUpdate.firstName = allowedFields.firstName;
      if (allowedFields.lastName !== undefined) shopUpdate.lastName = allowedFields.lastName;
      if (allowedFields.phone !== undefined) shopUpdate.phone = allowedFields.phone;
      if (allowedFields.email !== undefined) shopUpdate.shopEmail = allowedFields.email;
      if (allowedFields.gender !== undefined) shopUpdate.gender = allowedFields.gender;
      if (allowedFields.dateOfBirth !== undefined) shopUpdate.dateOfBirth = allowedFields.dateOfBirth;
      if (allowedFields.about !== undefined) {
        shopUpdate.designation = allowedFields.about
          ? allowedFields.about.split(',').map((item) => item.trim()).filter(Boolean)
          : [];
      }
      if (allowedFields.experience !== undefined) shopUpdate.experience = allowedFields.experience;
      if (allowedFields.language !== undefined) shopUpdate.language = allowedFields.language;
      if (allowedFields.gotra !== undefined) shopUpdate.gotra = allowedFields.gotra;
      if (allowedFields.pravar !== undefined) shopUpdate.pravar = allowedFields.pravar;
      if (allowedFields.veda !== undefined) shopUpdate.veda = allowedFields.veda;
      if (allowedFields.shakha !== undefined) shopUpdate.shakha = allowedFields.shakha;
      if (allowedFields.pankti !== undefined) shopUpdate.pankti = allowedFields.pankti;
      if (allowedFields.sutra !== undefined) shopUpdate.sutra = allowedFields.sutra;
      if (allowedFields.aadhar !== undefined) shopUpdate.aadharNumber = allowedFields.aadhar;
      if (allowedFields.zip !== undefined) shopUpdate.pincode = allowedFields.zip;
      if (
        allowedFields.address !== undefined ||
        allowedFields.city !== undefined ||
        allowedFields.state !== undefined ||
        allowedFields.country !== undefined
      ) {
        if (allowedFields.address !== undefined) shopUpdate["address.streetAddress"] = allowedFields.address;
        if (allowedFields.city !== undefined) shopUpdate["address.city"] = allowedFields.city;
        if (allowedFields.state !== undefined) shopUpdate["address.state"] = allowedFields.state;
        if (allowedFields.country !== undefined) shopUpdate["address.country"] = allowedFields.country;
      }

      if (Object.keys(shopUpdate).length > 0) {
        await Shop.findByIdAndUpdate(updatedUser.shop, shopUpdate, {
          runValidators: true,
        });
      }
    }

    return res.status(200).json({
      success: true,
      message:
        updatedUser?.role === "vendor"
          ? "Vendor details updated successfully."
          : "User details updated successfully.",
      data: updatedUser,
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res
        .status(400)
        .json({ success: false, message: "Email is already in use." });
    }
    return res.status(400).json({ success: false, message: error.message });
  }
};

/*  Create a saved Address for a user (Admin)  */
const addUserAddressByAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid user ID." });
    }
    const userExists = await User.exists({ _id: id });
    if (!userExists) {
      return res.status(404).json({ success: false, message: "User Not Found." });
    }

    const payload = {
      customer: id,
      firstName: String(req.body.firstName || "").trim(),
      lastName: String(req.body.lastName || "").trim(),
      address1: String(req.body.address1 || "").trim(),
      address2: String(req.body.address2 || "").trim(),
      city: String(req.body.city || "").trim(),
      province: String(req.body.province || req.body.state || "").trim(),
      country: String(req.body.country || "India").trim(),
      zip: String(req.body.zip || "").trim(),
      phone: String(req.body.phone || "").trim(),
      isDefault: Boolean(req.body.isDefault),
    };

    if (payload.isDefault) {
      await Address.updateMany({ customer: id }, { $set: { isDefault: false } });
    }

    const created = await Address.create(payload);
    return res.status(201).json({
      success: true,
      message: "Address added successfully.",
      data: created,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

/*  Update a saved Address for a user (Admin)  */
const updateUserAddressByAdmin = async (req, res) => {
  try {
    const { id, addressId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(addressId)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }

    const existing = await Address.findOne({ _id: addressId, customer: id });
    if (!existing) {
      return res.status(404).json({ success: false, message: "Address not found." });
    }

    const updates = {};
    if (req.body.firstName !== undefined) updates.firstName = String(req.body.firstName).trim();
    if (req.body.lastName !== undefined) updates.lastName = String(req.body.lastName).trim();
    if (req.body.address1 !== undefined) updates.address1 = String(req.body.address1).trim();
    if (req.body.address2 !== undefined) updates.address2 = String(req.body.address2).trim();
    if (req.body.city !== undefined) updates.city = String(req.body.city).trim();
    if (req.body.province !== undefined || req.body.state !== undefined) {
      updates.province = String(req.body.province ?? req.body.state ?? "").trim();
    }
    if (req.body.country !== undefined) updates.country = String(req.body.country).trim();
    if (req.body.zip !== undefined) updates.zip = String(req.body.zip).trim();
    if (req.body.phone !== undefined) updates.phone = String(req.body.phone).trim();
    if (req.body.isDefault !== undefined) {
      updates.isDefault = Boolean(req.body.isDefault);
      if (updates.isDefault) {
        await Address.updateMany(
          { customer: id, _id: { $ne: addressId } },
          { $set: { isDefault: false } }
        );
      }
    }

    const updated = await Address.findByIdAndUpdate(
      addressId,
      { $set: updates },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: "Address updated successfully.",
      data: updated,
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

/*  Delete a saved Address for a user (Admin)  */
const deleteUserAddressByAdmin = async (req, res) => {
  try {
    const { id, addressId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id) || !mongoose.Types.ObjectId.isValid(addressId)) {
      return res.status(400).json({ success: false, message: "Invalid ID." });
    }

    const deleted = await Address.findOneAndDelete({ _id: addressId, customer: id });
    if (!deleted) {
      return res.status(404).json({ success: false, message: "Address not found." });
    }

    return res.status(200).json({
      success: true,
      message: "Address deleted successfully.",
    });
  } catch (error) {
    return res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getUsersByAdmin,
  getUserOrdersByAdmin,
  updateUserRoleByAdmin,
  updateUserStatusByAdmin,
  updateUserDetailsByAdmin,
  addUserAddressByAdmin,
  updateUserAddressByAdmin,
  deleteUserAddressByAdmin,
};