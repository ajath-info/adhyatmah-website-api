const crypto = require("crypto");
const Booking = require("../../models/Booking");
const User = require("../../models/User");
const {
  createZoomMeetingForBooking,
  sanitizeBookingForResponse,
} = require("../../utils/zoom-util");

/**
 * Retry Zoom Meeting creation for an online booking.
 * Allowed for:
 *   - The customer who booked it
 *   - The assigned pandit (vendor)
 *   - Admin / Super Admin
 */
const retryZoomMeeting = async (req, res) => {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({
        error: true,
        code: 401,
        status: 0,
        message: "Unauthorized: Please provide a valid token",
      });
    }

    const bookingId = req.body.bookingId || req.params.id;
    if (!bookingId) {
      return res.status(400).json({
        error: true,
        code: 400,
        status: 0,
        message: "Booking ID is required",
      });
    }

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({
        error: true,
        code: 404,
        status: 0,
        message: "Booking not found",
      });
    }

    const userId = String(req.user._id);
    // Token mein role nahi hota, isliye DB se padho
    const userRole = (await User.findById(userId).select("role").lean())?.role;
    const isCustomer = String(booking.customer) === userId;
    const isVendor = String(booking.vendor) === userId;
    const isAdmin = ["admin", "super-admin"].includes(userRole);

    if (!isCustomer && !isVendor && !isAdmin) {
      return res.status(403).json({
        error: true,
        code: 403,
        status: 0,
        message: "You do not have permission to retry Zoom meeting creation for this booking",
      });
    }

    if (booking.pujaMode !== "online") {
      return res.status(400).json({
        error: true,
        code: 400,
        status: 0,
        message: "Cannot create Zoom meeting for an offline puja booking",
      });
    }

    if (booking.status === "payment_pending") {
      return res.status(400).json({
        error: true,
        code: 400,
        status: 0,
        message: "Zoom meeting cannot be created while payment is pending. Please complete payment first.",
      });
    }

    if (["cancel", "cancelled", "completed"].includes(booking.status)) {
      return res.status(400).json({
        error: true,
        code: 400,
        status: 0,
        message: "Zoom meeting cannot be created for a cancelled or completed booking",
      });
    }

    // A working link already exists: return it instead of creating a second meeting
    if (booking.zoomMeeting?.joinUrl && booking.zoomMeeting.status !== "failed") {
      return res.status(200).json({
        error: false,
        code: 200,
        status: 1,
        message: "Zoom meeting already exists",
        payload: {
          booking: sanitizeBookingForResponse(booking, { _id: userId, role: userRole }, false),
        },
      });
    }

    // Force retry creation
    const result = await createZoomMeetingForBooking(booking._id, true);

    if (!result.success) {
      return res.status(500).json({
        error: true,
        code: 500,
        status: 0,
        message: `Failed to create Zoom meeting: ${result.error}`,
      });
    }

    const updatedBooking = await Booking.findById(booking._id)
      .populate("customer", "firstName lastName email phone")
      .populate("vendor", "firstName lastName email phone")
      .populate("service", "poojaType description price");

    const sanitized = sanitizeBookingForResponse(updatedBooking, { _id: userId, role: userRole }, false);

    return res.status(200).json({
      error: false,
      code: 200,
      status: 1,
      message: "Zoom meeting created successfully",
      payload: {
        booking: sanitized,
      },
    });
  } catch (error) {
    console.error("Error in retryZoomMeeting:", error);
    return res.status(500).json({
      error: true,
      code: 500,
      status: 0,
      message: "Failed to retry Zoom meeting: " + error.message,
    });
  }
};

/**
 * Handle Zoom Webhooks (meeting started / ended, endpoint validation)
 */
const handleZoomWebhook = async (req, res) => {
  try {
    const secret = process.env.ZOOM_WEBHOOK_SECRET_TOKEN;

    // 1. Endpoint URL Validation Challenge (Zoom requirement when configuring webhook)
    if (req.body && req.body.event === "endpoint.url_validation") {
      const plainToken = req.body.payload?.plainToken;
      // "v0:" is the signature message prefix - never sign it for a caller
      if (typeof plainToken !== "string" || !plainToken || plainToken.startsWith("v0:")) {
        return res.status(400).send("Missing plainToken");
      }

      if (!secret) {
        console.warn("[Zoom Webhook] ZOOM_WEBHOOK_SECRET_TOKEN is not set, validation rejected");
        return res.status(500).json({ error: "Webhook not configured" });
      }

      const encryptedToken = crypto
        .createHmac("sha256", secret)
        .update(plainToken)
        .digest("hex");

      console.log("[Zoom Webhook] Successfully validated webhook endpoint URL");
      return res.status(200).json({
        plainToken,
        encryptedToken,
      });
    }

    // 2. Every event must carry a valid signature
    if (!secret) {
      console.warn("[Zoom Webhook] ZOOM_WEBHOOK_SECRET_TOKEN is not set, event rejected");
      return res.status(401).json({ error: "Webhook not configured" });
    }

    const signature = req.headers["x-zm-signature"];
    const timestamp = req.headers["x-zm-request-timestamp"];
    const tsSeconds = Number(timestamp);
    if (
      typeof signature !== "string" ||
      !timestamp ||
      !Number.isFinite(tsSeconds) ||
      Math.abs(Math.floor(Date.now() / 1000) - tsSeconds) > 300
    ) {
      console.warn("[Zoom Webhook] Missing or stale webhook timestamp/signature");
      return res.status(401).json({ error: "Invalid signature" });
    }

    const rawBody =
      req.rawBody !== undefined ? req.rawBody : JSON.stringify(req.body);
    const message = `v0:${timestamp}:${rawBody}`;
    const expectedSignature = `v0=${crypto.createHmac("sha256", secret).update(message).digest("hex")}`;
    const sigBuf = Buffer.from(signature, "utf8");
    const expBuf = Buffer.from(expectedSignature, "utf8");

    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      console.warn("[Zoom Webhook] Invalid webhook signature detected");
      return res.status(401).json({ error: "Invalid signature" });
    }

    const event = req.body?.event;
    const meetingId = req.body?.payload?.object?.id ? String(req.body.payload.object.id) : null;

    console.log(`[Zoom Webhook] Received event: ${event} for meeting ${meetingId}`);

    if (!meetingId) {
      return res.status(200).json({ received: true });
    }

    // Find the online booking with this meetingId
    const booking = await Booking.findOne({
      "zoomMeeting.meetingId": meetingId,
    });

    if (!booking) {
      console.log(`[Zoom Webhook] No booking found matching Zoom meetingId: ${meetingId}`);
      return res.status(200).json({ received: true });
    }

    if (event === "meeting.started") {
      if (["cancel", "cancelled", "completed", "payment_pending"].includes(booking.status)) {
        console.log(
          `[Zoom Webhook] Ignoring meeting.started for booking ${booking.bookingID} in status ${booking.status}`
        );
        return res.status(200).json({ received: true });
      }
      booking.zoomMeeting.status = "started";
      // Update status to ongoing
      booking.status = "ongoing";
      await booking.save();
      console.log(`[Zoom Webhook] Booking ${booking.bookingID} marked as ongoing (meeting started)`);
    } else if (event === "meeting.ended") {
      if (["cancel", "cancelled", "completed", "payment_pending"].includes(booking.status)) {
        console.log(
          `[Zoom Webhook] Ignoring meeting.ended for booking ${booking.bookingID} in status ${booking.status}`
        );
        return res.status(200).json({ received: true });
      }
      booking.zoomMeeting.status = "ended";

      // "Don't auto-mark bookings completed unless an env flag is set."
      const autoCompleteFlag = String(process.env.ZOOM_AUTO_COMPLETE_BOOKING || "")
        .trim()
        .toLowerCase();
      const autoComplete = autoCompleteFlag === "true" || autoCompleteFlag === "1";

      if (autoComplete) {
        booking.status = "completed";
        console.log(
          `[Zoom Webhook] Booking ${booking.bookingID} auto-marked as completed (ZOOM_AUTO_COMPLETE_BOOKING is enabled)`
        );
      } else {
        console.log(
          `[Zoom Webhook] Meeting ended for booking ${booking.bookingID}. Auto-complete disabled by env flag.`
        );
      }

      await booking.save();
    }

    return res.status(200).json({ received: true });
  } catch (error) {
    console.error("[Zoom Webhook] Error processing event:", error);
    return res.status(500).json({ error: error.message });
  }
};

module.exports = {
  retryZoomMeeting,
  handleZoomWebhook,
};