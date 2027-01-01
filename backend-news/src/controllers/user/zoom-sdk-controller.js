const crypto = require("crypto");
const Booking = require("../../models/Booking");
const User = require("../../models/User");

const b64 = (value) => Buffer.from(JSON.stringify(value)).toString("base64url");

// Meeting SDK signature (HS256). Role 0 = participant.
function createSignature(key, secret, meetingNumber) {
  const iat = Math.floor(Date.now() / 1000) - 30;
  const exp = iat + 60 * 60 * 2;
  const data = `${b64({ alg: "HS256", typ: "JWT" })}.${b64({
    appKey: key,
    sdkKey: key,
    mn: meetingNumber,
    role: 0,
    iat,
    exp,
    tokenExp: exp,
  })}`;
  return `${data}.${crypto.createHmac("sha256", secret).update(data).digest("base64url")}`;
}

const fail = (res, code, message) =>
  res.status(code).json({ error: true, code, status: 0, message });

const getZoomSdkSignature = async (req, res) => {
  try {
    const key = process.env.ZOOM_SDK_CLIENT_ID;
    const secret = process.env.ZOOM_SDK_CLIENT_SECRET;
    if (!key || !secret) return fail(res, 500, "Zoom SDK keys are not configured");

    const booking = await Booking.findById(req.params.id).lean();
    if (!booking) return fail(res, 404, "Booking not found");

    const userId = String(req.user._id);
    const user = await User.findById(userId).select("role firstName lastName").lean();
    const allowed =
      String(booking.customer) === userId ||
      String(booking.vendor) === userId ||
      ["admin", "super-admin"].includes(user?.role);
    if (!allowed) return fail(res, 403, "You cannot join this puja");

    if (["payment_pending", "cancel", "cancelled", "completed"].includes(booking.status)) {
      return fail(res, 400, "This booking is not active");
    }

    const meetingNumber = String(booking.zoomMeeting?.meetingId || "");
    if (!meetingNumber) return fail(res, 400, "Meeting is not ready yet");

    const userName = `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "Devotee";

    // Meeting ke baad kaun kahan wapas jayega
    let backUrl = "/profile/bookings";
    if (String(booking.vendor) === userId) backUrl = `/vendor/bookings/${booking._id}`;
    else if (["admin", "super-admin"].includes(user?.role)) backUrl = `/admin/bookings/${booking._id}`;

    return res.status(200).json({
      error: false,
      code: 200,
      status: 1,
      payload: {
        sdkKey: key,
        signature: createSignature(key, secret, meetingNumber),
        meetingNumber,
        passWord: booking.zoomMeeting.password || "",
        userName,
        backUrl,
      },
    });
  } catch (error) {
    console.error("[Zoom SDK] signature error:", error.message);
    return fail(res, 500, "Could not open the meeting");
  }
};

module.exports = { getZoomSdkSignature };