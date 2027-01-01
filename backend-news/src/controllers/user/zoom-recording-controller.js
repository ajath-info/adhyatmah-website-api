const Booking = require("../../models/Booking");
const User = require("../../models/User");
const { getZoomAccessToken } = require("../../utils/zoom-util");

const fail = (res, code, message) =>
  res.status(code).json({ error: true, code, status: 0, message });

// Admin, ya jis customer/pandit ki request approve hui ho: cloud recording ka link aur passcode
const getZoomRecording = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("role").lean();
    const booking = await Booking.findById(req.params.id).select("+recordingRequests").lean();
    if (!booking) return fail(res, 404, "Booking not found");

    if (!["admin", "super-admin"].includes(user?.role)) {
      const uid = String(req.user._id);
      const isParticipant = [booking.customer, booking.vendor].some((id) => String(id) === uid);
      const approved = booking.recordingRequests?.some((r) => String(r.user) === uid && r.status === "approved");
      if (!isParticipant || !approved) return fail(res, 403, "You do not have access to this recording");
    }

    if (booking.pujaMode !== "online") return fail(res, 400, "Recordings are available only for online pujas");

    const meetingId = booking.zoomMeeting?.meetingId;
    if (!meetingId) return fail(res, 404, "No Zoom meeting for this booking");

    const token = await getZoomAccessToken();
    const zoomRes = await fetch(`https://api.zoom.us/v2/meetings/${encodeURIComponent(meetingId)}/recordings`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const data = await zoomRes.json();
    if (!zoomRes.ok) {
      console.error("[Zoom] recording error:", data.code, data.message);
      if (data.code === 3301) return fail(res, 404, "Recording is not available yet");
      return fail(res, 502, data.message || "Zoom could not return the recording");
    }

    const processing = (data.recording_files || []).some((file) => file.status === "processing");
    let link = data.share_url || "";
    if (link && data.recording_play_passcode) {
      try {
        const parsed = new URL(link);
        parsed.searchParams.set("pwd", data.recording_play_passcode);
        link = parsed.toString();
      } catch {
        const sep = link.includes("?") ? "&" : "?";
        link += `${sep}pwd=${encodeURIComponent(data.recording_play_passcode)}`;
      }
    }

    return res.status(200).json({
      error: false,
      code: 200,
      status: 1,
      payload: { processing, link, password: data.password || "" },
    });
  } catch (error) {
    console.error("[Zoom] recording error:", error.message);
    return fail(res, 500, "Could not load the recording");
  }
};

// Customer ya pandit: online puja complete hone ke baad recording maangna
const requestRecording = async (req, res) => {
  try {
    const uid = String(req.user._id);
    const booking = await Booking.findById(req.params.id).lean();
    if (!booking) return fail(res, 404, "Booking not found");

    let role = null;
    if (String(booking.customer) === uid) role = "customer";
    else if (String(booking.vendor) === uid) role = "vendor";
    if (!role) return fail(res, 403, "This is not your booking");

    if (booking.pujaMode !== "online" || booking.status !== "completed") {
      return fail(res, 400, "Recording can be requested only after an online puja is completed");
    }
    if (!booking.zoomMeeting?.meetingId) return fail(res, 404, "No Zoom meeting for this booking");

    // Naya request (ek user ka sirf ek entry)
    const added = await Booking.updateOne(
      { _id: booking._id, "recordingRequests.user": { $ne: req.user._id } },
      { $push: { recordingRequests: { user: req.user._id, role } } },
      { timestamps: false }
    );

    // Pehle reject hua tha to dobara pending
    if (!added.modifiedCount) {
      await Booking.updateOne(
        { _id: booking._id, recordingRequests: { $elemMatch: { user: req.user._id, status: "rejected" } } },
        {
          $set: {
            "recordingRequests.$.status": "pending",
            "recordingRequests.$.requestedAt": new Date(),
            "recordingRequests.$.reviewedAt": null,
          },
        },
        { timestamps: false }
      );
    }

    return res.status(200).json({ error: false, code: 200, status: 1, message: "Recording request sent" });
  } catch (error) {
    console.error("[Recording] request error:", error.message);
    return fail(res, 500, "Could not send the request");
  }
};

// Admin: request approve ya reject
const reviewRecordingRequest = async (req, res) => {
  try {
    const { action } = req.body;
    if (!["approve", "reject"].includes(action)) return fail(res, 400, "Invalid action");

    const result = await Booking.updateOne(
      { _id: req.params.id, "recordingRequests._id": req.params.requestId },
      {
        $set: {
          "recordingRequests.$.status": action === "approve" ? "approved" : "rejected",
          "recordingRequests.$.reviewedAt": new Date(),
        },
      },
      { timestamps: false }
    );
    if (!result.matchedCount) return fail(res, 404, "Request not found");

    return res.status(200).json({
      error: false,
      code: 200,
      status: 1,
      message: action === "approve" ? "Access approved" : "Request rejected",
    });
  } catch (error) {
    console.error("[Recording] review error:", error.message);
    return fail(res, 500, "Could not update the request");
  }
};

module.exports = { getZoomRecording, requestRecording, reviewRecordingRequest };