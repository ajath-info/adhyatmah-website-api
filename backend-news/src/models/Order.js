const mongoose = require("mongoose");

const OrderSchema = new mongoose.Schema(
  {
    paymentMethod: {
      type: String,
      required: [true, "Payment Method is required."],
      enum: ["Stripe", "PayPal", "COD", "Razorpay"],
    },
    orderNo: {
      type: String,
      required: [true, "Order No is required."],
    },
    paymentId: {
      type: String,
    },
    subTotal: {
      type: Number,
      required: [true, "Subtotal is required."],
    },
    total: {
      type: Number,
      required: [true, "Total is required."],
    },
    totalItems: {
      type: Number,
      required: [true, "Total items is required."],
    },
    shipping: {
      type: Number,
      required: [true, "ShippingFee is required."],
    },
	tax:{
	  type: String,	
	},
    discount: {
      type: Number,
    },
    currency: {
      type: String,
      required: [true, "currency is required."],
    },
    conversionRate: {
      type: Number,
      required: [true, "Conversion rate is required."],
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "on-the-way", "delivered", "canceled", "returned"],
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
    items: {
      type: Array,
    },
    note: {
      type: String,
    },
    courierName: {
      type: String,
      default: "",
    },
    trackingLink: {
      type: String,
      default: "",
    },
    trackingId: {
      type: String,
    },
    user: {
      _id: {
        type: mongoose.Types.ObjectId,
      },
      firstName: {
        type: String,
        required: [true, "First name is required."],
      },
      lastName: {
        type: String,
        required: [true, "Last name is required."],
      },
      email: {
        type: String,
        required: [true, "Email is required."],
      },
      phone: {
        type: String,
        required: [true, "Phone is required."],
      },
      address: {
        type: String,
        required: [true, "Address is required."],
      },
      city: {
        type: String,
        required: [true, "City is required."],
      },
      zip: {
        type: String,
        required: [true, "Postal code is required."],
      },
      country: {
        type: String,
        required: [true, "Country is required."],
      },
      state: {
        type: String,
        required: [true, "State is required."],
      },
      shippingAddress: {
        firstName: String,
        lastName: String,
        address: String,
        city: String,
        state: String,
        zip: String,
        country: String,
      },
    },
  },
  {
    timestamps: true,
  }
);

OrderSchema.index({ createdAt: -1 });
OrderSchema.index({ status: 1, createdAt: -1 });
OrderSchema.index({ paymentStatus: 1 });
OrderSchema.index({ "user._id": 1 });

const Order = mongoose.models.Order || mongoose.model("Order", OrderSchema);
module.exports = Order;