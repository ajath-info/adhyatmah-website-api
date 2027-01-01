const mongoose = require("mongoose");

const BookingSchema =
  new mongoose.Schema(
    {
      customer: {
        type:
          mongoose.Types.ObjectId,

        ref: "User",

        required: [
          true,
          "Customer is required",
        ],
      },

      vendor: {
        type:
          mongoose.Types.ObjectId,

        ref: "User",

        required: [
          true,
          "Vendor (Pandit) is required",
        ],
      },

      service: {
        type:
          mongoose.Types.ObjectId,

        ref: "Service",

        required: [
          true,
          "Service is required",
        ],
      },

      poojaType: {
        type: String,

        required: [
          true,
          "Pooja type is required",
        ],
      },

      package: {
        type: String,

        required: [
          true,
          "Package is required",
        ],
      },

      dateTime: {
        type: Date,

        required: [
          true,
          "Date and time are required",
        ],
      },

      duration: {
        type: String,

        default: "2 hours",
      },

      pujaMode: {
        type: String,
        enum: ["offline", "online"],
        default: "offline",
      },

      address: {

        streetAddress: {
          type: String,
          required: function () {
            return this.pujaMode !== "online";
          },
        },

        city: {
          type: String,
          required: function () {
            return this.pujaMode !== "online";
          },
        },

        state: {
          type: String,
          required: function () {
            return this.pujaMode !== "online";
          },
        },

        country: {
          type: String,
          required: function () {
            return this.pujaMode !== "online";
          },
        },

        zip: {
          type: String,
        },

        landmark: { type: String, default: "" },
        addressType: { type: String, default: "" },
      },

      // ------------------------------------
      // Puja Samagri
      // ------------------------------------
      pujaSamagri: {

        pujaKit: [
          {
            type:
              mongoose.Schema.Types.ObjectId,

            ref: "Product",
          },
        ],

        instantKit: [
          {
            type:
              mongoose.Schema.Types.ObjectId,

            ref: "Product",
          },
        ],
      },

      language: {
        type: [String],

        // Note: previously restricted to a hardcoded enum list. Languages
        // are now managed dynamically from the admin Languages page and
        // validated against the DB in booking-controller.js at request
        // time, so the schema-level enum was removed to avoid the two
        // lists going out of sync.
        default: ["hindi"],
      },

      status: {
        type: String,

        enum: [
          "payment_pending",
          "pending",
          "ongoing",
          "upcoming",
          "completed",
          "accept",
          "cancelled",
        ],

        default: "payment_pending",
      },

      paymentAmount: {
        type: Number,

        required: [
          true,
          "Payment amount is required",
        ],
      },

      // ------------------------------------
      // Coupon (optional) - discount is always
      // calculated server-side, never trusted
      // from the client. See coupon-util.js.
      // ------------------------------------
      couponCode: {
        type: String,
        default: null,
      },

      discount: {
        type: Number,
        default: 0,
      },

      // Set only when booked through a Puja Combo (optional, additive)
      pujaCombo: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PujaCombo",
        default: null,
      },

      zoomMeeting: {
        meetingId: {
          type: String,
          default: null,
          index: true,
        },
        joinUrl: {
          type: String,
          default: null,
        },
        startUrl: {
          type: String,
          default: null,
        },
        password: {
          type: String,
          default: null,
        },
        status: {
          type: String,
          enum: [
            "not_created",
            "created",
            "started",
            "ended",
            "failed",
            "cancelled",
          ],
          default: "not_created",
        },
        error: {
          type: String,
          default: null,
        },
        createdAt: {
          type: Date,
          default: null,
        },
      },

      // Recording access requests (online puja). Hidden by default so it never
      // leaks through other booking APIs; use .select("+recordingRequests").
      recordingRequests: {
        type: [
          {
            user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
            role: { type: String, enum: ["customer", "vendor"], required: true },
            status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending" },
            requestedAt: { type: Date, default: Date.now },
            reviewedAt: { type: Date, default: null },
          },
        ],
        select: false,
        default: undefined,
      },

      bookingID: {
        type: String,

        unique: true,

        default: function () {
          return `#${Math.random()
            .toString(36)
            .substr(2, 12)
            .toUpperCase()}`;
        },
      },
    },

    {
      timestamps: true,
    }
  );

BookingSchema.index({ createdAt: -1 });
BookingSchema.index({ status: 1, createdAt: -1 });
BookingSchema.index({ vendor: 1, status: 1 });
BookingSchema.index({ customer: 1 });
BookingSchema.index({ dateTime: -1 });

const Booking =
  mongoose.models.Booking ||
  mongoose.model(
    "Booking",
    BookingSchema
  );

module.exports = Booking;