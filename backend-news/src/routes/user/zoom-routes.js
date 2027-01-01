const express = require("express");
const router = express.Router();
const zoomController = require("../../controllers/user/zoom-controller");
const verifyToken = require("../../middlewares/jwt-middleware");

// Zoom Meeting Retry Route (authenticated)
router.post("/retryZoomMeeting", verifyToken, zoomController.retryZoomMeeting);
router.post("/bookings/:id/retry-zoom", verifyToken, zoomController.retryZoomMeeting);

// Website ke andar meeting join karne ke liye
router.get(
  "/bookings/:id/zoom-signature",
  verifyToken,
  require("../../controllers/user/zoom-sdk-controller").getZoomSdkSignature
);

// Admin: puja ki recording
router.get(
  "/bookings/:id/zoom-recording",
  verifyToken,
  require("../../controllers/user/zoom-recording-controller").getZoomRecording
);

// Customer / pandit: recording request
router.post(
  "/bookings/:id/recording-request",
  verifyToken,
  require("../../controllers/user/zoom-recording-controller").requestRecording
);

// Zoom Webhook Route (no authentication required - verified via Zoom challenge/signature)
router.post("/zoom-webhook", zoomController.handleZoomWebhook);

module.exports = router;