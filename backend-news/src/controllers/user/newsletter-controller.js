const Newsletter = require("../../models/Newsletter");

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/*  Create Newsletter Entry */
const createNewsletter = async (req, res) => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase();

    if (!email || !EMAIL_RE.test(email)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const existing = await Newsletter.findOne({ email }).select("_id").lean();
    if (existing) {
      return res.status(409).json({
        success: false,
        alreadySubscribed: true,
        message: "You are already subscribed to our newsletter!",
      });
    }

    await Newsletter.create({
      email,
      createdAt: new Date(),
    });

    return res.status(201).json({
      success: true,
      message: "Subscribed successfully! Thank you for joining Adhyatmah.",
    });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({
        success: false,
        alreadySubscribed: true,
        message: "You are already subscribed to our newsletter!",
      });
    }

    console.error("createNewsletter error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to subscribe right now. Please try again.",
    });
  }
};
module.exports = {
  createNewsletter,
};
