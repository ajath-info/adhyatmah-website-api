const mongoose = require("mongoose");
const crypto = require("crypto");
const Booking = require("../models/Booking");
const { sendEmail } = require("./mailer-util");

let cachedToken = null;
let tokenExpiresAt = 0;

/**
 * Get Zoom Server-to-Server OAuth access token.
 * Reuses cached token until 60 seconds before expiration.
 */
async function getZoomAccessToken() {
  const accountId = process.env.ZOOM_ACCOUNT_ID;
  const clientId = process.env.ZOOM_CLIENT_ID;
  const clientSecret = process.env.ZOOM_CLIENT_SECRET;

  if (!accountId || !clientId || !clientSecret) {
    throw new Error(
      "Zoom Server-to-Server OAuth credentials are missing. Please configure ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID, and ZOOM_CLIENT_SECRET in .env"
    );
  }

  // Check cache (with 60s buffer)
  if (cachedToken && tokenExpiresAt && Date.now() < tokenExpiresAt - 60000) {
    return cachedToken;
  }

  const authString = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const tokenUrl = `https://zoom.us/oauth/token?grant_type=account_credentials&account_id=${encodeURIComponent(
    accountId
  )}`;

  const res = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      Authorization: `Basic ${authString}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(
      `Zoom OAuth token request failed (${res.status}): ${errorText}`
    );
  }

  const data = await res.json();
  cachedToken = data.access_token;
  tokenExpiresAt = Date.now() + (data.expires_in || 3600) * 1000;
  return cachedToken;
}

/**
 * Parses duration strings into total integer minutes.
 * Examples:
 *   "2 hours" -> 120
 *   "3-4 Hrs" -> 240
 *   "1-2 Hrs" -> 120
 *   "45 mins" -> 45
 */
function parseDurationToMinutes(durationStr) {
  if (!durationStr || typeof durationStr !== "string") {
    return 120; // default 2 hours
  }

  const str = durationStr.toLowerCase().trim();

  // Range of hours like "3-4 hrs" or "3 - 4 hours"
  const hourRangeMatch = str.match(/(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)\s*(?:hrs?|hours?)/);
  if (hourRangeMatch) {
    const maxHours = parseFloat(hourRangeMatch[2]);
    return Math.round(maxHours * 60);
  }

  // Composite like "1 hr 30 mins" or "1 hour 45 min"
  const compositeMatch = str.match(/(\d+)\s*(?:hrs?|hours?)\s*(\d+)\s*(?:mins?|minutes?)/);
  if (compositeMatch) {
    return parseInt(compositeMatch[1], 10) * 60 + parseInt(compositeMatch[2], 10);
  }

  // Single hour like "2 hours", "1.5 hr"
  const singleHourMatch = str.match(/(\d+(?:\.\d+)?)\s*(?:hrs?|hours?)/);
  if (singleHourMatch) {
    return Math.round(parseFloat(singleHourMatch[1]) * 60);
  }

  // Minutes like "45 mins", "90 minutes"
  const minuteMatch = str.match(/(\d+)\s*(?:mins?|minutes?)/);
  if (minuteMatch) {
    return parseInt(minuteMatch[1], 10);
  }

  // Pure number fallback
  const numericMatch = str.match(/\d+/);
  if (numericMatch) {
    const num = parseInt(numericMatch[0], 10);
    // If <= 12 assume hours, otherwise minutes
    return num <= 12 ? num * 60 : num;
  }

  return 120;
}

/**
 * Creates a scheduled Zoom meeting via Zoom API.
 */
async function createZoomMeeting({ topic, startTime, durationMinutes, agenda }) {
  const token = await getZoomAccessToken();

  const meetingPayload = {
    topic: topic || "Online Puja - Adhyatmah",
    type: 2, // Scheduled meeting
    // India time bina "Z" ke, timezone neeche diya hai (IST = UTC+5:30)
    start_time: new Date(new Date(startTime).getTime() + 330 * 60 * 1000).toISOString().slice(0, 19),
    duration: durationMinutes || 120,
    timezone: "Asia/Kolkata",
    agenda: agenda || "Adhyatmah Online Puja Live Stream",
    settings: {
      host_video: true,
      participant_video: true,
      join_before_host: true,
      jbh_time: 5,
      mute_upon_entry: false,
      waiting_room: false,
      meeting_authentication: false,
      approval_type: 2, // Registration nahi chahiye
      auto_recording: "cloud",
    },
  };

  const res = await fetch("https://api.zoom.us/v2/users/me/meetings", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(meetingPayload),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Zoom API create meeting failed (${res.status}): ${errorText}`);
  }

  const meetingData = await res.json();
  return {
    meetingId: String(meetingData.id),
    joinUrl: meetingData.join_url,
    startUrl: meetingData.start_url,
    password: meetingData.password || "",
  };
}

/**
 * Deletes a Zoom meeting via Zoom API.
 */
async function deleteZoomMeeting(meetingId) {
  if (!meetingId) return;

  try {
    const token = await getZoomAccessToken();
    const res = await fetch(`https://api.zoom.us/v2/meetings/${encodeURIComponent(meetingId)}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (res.status === 404) {
      console.log(`[Zoom] Meeting ${meetingId} was already deleted or not found.`);
      return;
    }

    if (!res.ok) {
      const errorText = await res.text();
      console.warn(`[Zoom] Delete meeting ${meetingId} returned ${res.status}: ${errorText}`);
    } else {
      console.log(`[Zoom] Successfully deleted meeting ${meetingId}`);
    }
  } catch (error) {
    console.error(`[Zoom] Error deleting meeting ${meetingId}:`, error.message);
  }
}

/**
 * Sends confirmation email with Zoom join details to the customer.
 */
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

async function sendZoomCustomerEmail(booking) {
  if (!booking?.customer?.email || !booking?.zoomMeeting?.joinUrl) {
    return;
  }

  const safeJoinUrl = safeHttpUrl(booking.zoomMeeting.joinUrl);
  if (!safeJoinUrl) {
    console.warn(`[Zoom] Refusing to email invalid joinUrl for booking ${booking.bookingID}`);
    return;
  }

  const customerName = escapeHtml(
    `${booking.customer.firstName || ""} ${booking.customer.lastName || ""}`.trim() || "Devotee"
  );
  const vendorName = escapeHtml(
    `${booking.vendor?.firstName || ""} ${booking.vendor?.lastName || ""}`.trim() || "Pandit Ji"
  );
  const poojaType = escapeHtml(booking.poojaType);
  const bookingID = escapeHtml(booking.bookingID);
  const duration = escapeHtml(booking.duration || "2 hours");
  const meetingId = escapeHtml(booking.zoomMeeting.meetingId);
  const passcode = escapeHtml(booking.zoomMeeting.password || "No passcode required");
  const supportEmail = escapeHtml(process.env.ADMIN_EMAIL || "support@adhyatmah.com");
  const dateFormatted = escapeHtml(
    new Date(booking.dateTime).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      dateStyle: "full",
      timeStyle: "short",
    })
  );

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #fed7aa; border-radius: 12px; background-color: #fffaf5;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h1 style="color: #ea580c; margin-bottom: 8px;">Adhyatmah</h1>
        <h2 style="color: #292524; font-size: 20px; margin-top: 0;">Online Puja Confirmed via Zoom</h2>
      </div>

      <p style="font-size: 16px; color: #44403c;">Namaste <strong>${customerName}</strong>,</p>
      <p style="font-size: 15px; color: #57534e; line-height: 1.6;">
        Your booking for <strong>${poojaType}</strong> has been successfully confirmed! Pandit <strong>${vendorName}</strong> will perform your sacred puja live over Zoom.
      </p>

      <div style="background-color: #ffffff; border: 1px solid #fdba74; border-radius: 8px; padding: 18px; margin: 20px 0;">
        <h3 style="margin-top: 0; color: #c2410c; font-size: 16px;">Booking & Zoom Meeting Details:</h3>
        <p style="margin: 6px 0; font-size: 14px;"><strong>Booking ID:</strong> ${bookingID}</p>
        <p style="margin: 6px 0; font-size: 14px;"><strong>Puja Service:</strong> ${poojaType}</p>
        <p style="margin: 6px 0; font-size: 14px;"><strong>Date & Time (IST):</strong> ${dateFormatted}</p>
        <p style="margin: 6px 0; font-size: 14px;"><strong>Duration:</strong> ${duration}</p>
        <p style="margin: 6px 0; font-size: 14px;"><strong>Assigned Pandit:</strong> ${vendorName}</p>
        <hr style="border: 0; border-top: 1px dashed #fdba74; margin: 12px 0;" />
        <p style="margin: 6px 0; font-size: 14px;"><strong>Zoom Meeting ID:</strong> ${meetingId}</p>
        <p style="margin: 6px 0; font-size: 14px;"><strong>Passcode:</strong> ${passcode}</p>
      </div>

      <div style="text-align: center; margin: 28px 0;">
        <a href="${escapeHtml(safeJoinUrl)}" target="_blank" style="display: inline-block; background-color: #f97316; color: #ffffff; font-weight: bold; font-size: 16px; text-decoration: none; padding: 14px 28px; border-radius: 50px; box-shadow: 0 4px 12px rgba(249,115,22,0.3);">
          Join on Zoom
        </a>
      </div>

      <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 12px; border-radius: 4px; margin: 20px 0;">
        <p style="margin: 0; font-size: 13px; color: #92400e; line-height: 1.5;">
          <strong>Preparation Tips:</strong> Please join 5–10 minutes early. Keep a clean space, a brass or copper vessel with water, flowers, and a diya handy if you would like your family to participate actively.
        </p>
      </div>

      <p style="font-size: 14px; color: #78716c; margin-top: 24px;">
        If you have any questions or need to reschedule, please contact support at ${supportEmail}.
      </p>

      <p style="font-size: 14px; color: #ea580c; font-weight: bold; margin-bottom: 0;">May the blessings of the Divine be upon you and your family.</p>
    </div>
  `;

  try {
    await sendEmail(
      booking.customer.email,
      `Your Online Puja Zoom Meeting is Confirmed - ${booking.bookingID}`,
      html
    );
    console.log(`[Zoom] Confirmation email sent to ${booking.customer.email}`);
  } catch (emailErr) {
    console.warn(`[Zoom] Failed to send customer confirmation email:`, emailErr.message);
  }
}

/**
 * Creates a Zoom meeting for an online booking and persists to database.
 * Sends customer join email upon success.
 *
 * @param {string|mongoose.Types.ObjectId} bookingId
 * @param {boolean} forceRetry - When true, attempts even if status === 'failed'
 */
async function createZoomMeetingForBooking(bookingOrId, forceRetry = false) {
  let booking;

  try {
    if (bookingOrId && typeof bookingOrId === "object" && typeof bookingOrId.save === "function") {
      booking = bookingOrId;
    } else if (bookingOrId && typeof bookingOrId === "object" && bookingOrId._id) {
      if (mongoose.Types.ObjectId.isValid(bookingOrId._id)) {
        booking = await Booking.findById(bookingOrId._id)
          .populate("customer", "firstName lastName email phone")
          .populate("vendor", "firstName lastName email phone");
      } else {
        booking = bookingOrId;
      }
    } else if (bookingOrId && mongoose.Types.ObjectId.isValid(bookingOrId)) {
      booking = await Booking.findById(bookingOrId)
        .populate("customer", "firstName lastName email phone")
        .populate("vendor", "firstName lastName email phone");
    }
  } catch (lookupErr) {
    console.warn(`[Zoom] Booking lookup failed:`, lookupErr.message);
  }

  if (!booking) {
    console.warn(`[Zoom] Booking not found for id/object:`, bookingOrId);
    return { success: false, error: "Booking not found" };
  }

  // Only create meetings for online bookings
  if (booking.pujaMode !== "online") {
    console.log(`[Zoom] Booking ${booking.bookingID} is offline. Skipping Zoom meeting creation.`);
    return { skipped: true, reason: "offline" };
  }

  // Zoom link is created strictly AFTER payment confirmation
  if (booking.status === "payment_pending") {
    console.warn(`[Zoom] Cannot create Zoom meeting for unpaid booking ${booking.bookingID}`);
    return { success: false, error: "Payment is pending" };
  }

  // If meeting already created and not force-retrying
  if (
    !forceRetry &&
    booking.zoomMeeting?.meetingId &&
    booking.zoomMeeting?.status === "created"
  ) {
    console.log(`[Zoom] Meeting already exists for booking ${booking.bookingID}`);
    return { success: true, zoomMeeting: booking.zoomMeeting };
  }

  try {
    const vendorName = `${booking.vendor?.firstName || ""} ${booking.vendor?.lastName || ""}`.trim() || "Pandit Ji";
    const durationMinutes = parseDurationToMinutes(booking.duration);

    console.log(
      `[Zoom] Creating meeting for booking ${booking.bookingID} (${booking.poojaType}, ${durationMinutes} mins)`
    );

    const meetingInfo = await createZoomMeeting({
      topic: `Online Puja: ${booking.poojaType}${booking.bookingID ? ` | ${booking.bookingID}` : ""}`,
      startTime: booking.dateTime,
      durationMinutes,
      agenda: `Online Puja booking ${booking.bookingID} with Pandit ${vendorName}`,
    });

    booking.zoomMeeting = {
      meetingId: meetingInfo.meetingId,
      joinUrl: meetingInfo.joinUrl,
      startUrl: meetingInfo.startUrl,
      password: meetingInfo.password,
      status: "created",
      error: null,
      createdAt: new Date(),
    };

    await booking.save();
    console.log(
      `[Zoom] Meeting created successfully: ${meetingInfo.meetingId} for booking ${booking.bookingID}`
    );

    // Send email notification to customer
    await sendZoomCustomerEmail(booking);

    return { success: true, zoomMeeting: booking.zoomMeeting };
  } catch (error) {
    console.error(`[Zoom] Failed to create meeting for booking ${booking.bookingID}:`, error.message);

    const existingZoom =
      booking.zoomMeeting && typeof booking.zoomMeeting.toObject === "function"
        ? booking.zoomMeeting.toObject()
        : booking.zoomMeeting || {};

    booking.zoomMeeting = {
      ...existingZoom,
      status: "failed",
      error: error.message,
    };
    await booking.save();

    return { success: false, error: error.message };
  }
}

/**
 * Sanitizes booking object before sending over the wire.
 * CRITICAL SECURITY RULE:
 * The host start link must never be sent to customers or exposed in list APIs.
 *
 * @param {Object} bookingObj - Plain JS object or Mongoose document
 * @param {Object} viewerUser - Decoded auth token of the requesting user (can be null)
 * @param {boolean} isList - True if returning a list of bookings
 */
function sanitizeBookingForResponse(bookingObj, viewerUser = null, isList = false) {
  if (!bookingObj) return bookingObj;

  const item = typeof bookingObj.toObject === "function" ? bookingObj.toObject() : { ...bookingObj };

  if (item.zoomMeeting) {
    item.zoomMeeting = { ...item.zoomMeeting };

    // Before payment confirmation, never leak Zoom details
    if (item.status === "payment_pending") {
      delete item.zoomMeeting.joinUrl;
      delete item.zoomMeeting.startUrl;
      delete item.zoomMeeting.password;
    } else if (isList) {
      // 1. In list APIs: ALWAYS remove startUrl
      delete item.zoomMeeting.startUrl;
    } else {
      // 2. In single booking API:
      // Only admin/super-admin can see startUrl
      const isViewerAdmin =
        viewerUser === true ||
        (viewerUser && ["admin", "super-admin"].includes(viewerUser.role));

      if (!isViewerAdmin) {
        delete item.zoomMeeting.startUrl;
      }
    }
  }

  return item;
}

module.exports = {
  getZoomAccessToken,
  parseDurationToMinutes,
  createZoomMeeting,
  deleteZoomMeeting,
  createZoomMeetingForBooking,
  sendZoomCustomerEmail,
  sanitizeBookingForResponse,
};