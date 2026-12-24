const Currency = require("../../models/Currencies");
/*  Get Admin Currencies */
const getAdminCurrencies = async (req, res) => {
  try {
    const { page: pageQuery, limit: limitQuery } = req.query;

    const limit = parseInt(limitQuery) || 10;
    const page = parseInt(pageQuery) || 1;
    const search = req.query.search || "";
    const searchQuery = {
      $or: [
        { name: { $regex: search, $options: "i" } },
        { code: { $regex: search, $options: "i" } },
        { country: { $regex: search, $options: "i" } },
      ],
    };

    const skip = limit * (page - 1);

    const currencies = await Currency.aggregate([
      { $match: search ? searchQuery : {} },
      {
        $skip: skip,
      },
      {
        $limit: limit,
      },

      {
        $project: {
          name: 1,
          code: 1,
          rate: 1,
          country: 1,
          status: 1,
          base: 1,
          createdAt: 1,
        },
      },
      {
        $sort: { base: -1 }, // true (1) will come before false (0)
      },
    ]);

    res.status(200).json({
      success: true,
      data: currencies,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
/*  Get Currency by ID */
const getCurrency = async (req, res) => {
  try {
    const currency = await Currency.findById(req.params.cid);

    res.status(200).json({
      success: true,
      data: currency,
      message: "Currency created!",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
/*  Create New Currency */
const createCurrency = async (req, res) => {
  try {
    const requestedCode = String(req.body?.code || "").trim().toUpperCase();
    if (requestedCode !== "INR") {
      return res.status(400).json({
        success: false,
        message: "Only INR (₹) currency is supported on this platform.",
      });
    }

    const existingInr = await Currency.findOne({ code: "INR" });
    if (existingInr) {
      return res.status(400).json({
        success: false,
        message: "INR (₹) currency already exists.",
      });
    }

    const newCurrency = await Currency.create({
      ...req.body,
      code: "INR",
      name: "Indian Rupee",
      country: "India",
      base: true,
      rate: 1,
      rateType: "default",
      status: "active",
    });

    await Currency.updateMany({ _id: { $ne: newCurrency._id } }, { base: false });

    res.status(201).json({
      success: true,
      data: newCurrency,
      message: "Currency created!",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
/*  Update Currency */
const updateCurrency = async (req, res) => {
  try {
    const existing = await Currency.findById(req.params.cid);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Currency not found.",
      });
    }

    const requestedCode = req.body?.code
      ? String(req.body.code).trim().toUpperCase()
      : existing.code.toUpperCase();
    if (existing.code.toUpperCase() !== "INR" || requestedCode !== "INR") {
      return res.status(400).json({
        success: false,
        message: "Only INR (₹) currency is supported on this platform.",
      });
    }

    await Currency.updateMany({ _id: { $ne: existing._id } }, { base: false });

    const updatedCurrency = await Currency.findByIdAndUpdate(
      req.params.cid,
      {
        ...req.body,
        code: "INR",
        name: "Indian Rupee",
        country: "India",
        base: true,
        rate: 1,
        rateType: "default",
        status: "active",
      },
      {
        new: true,
      }
    );

    res.status(200).json({
      success: true,
      data: updatedCurrency,
      message: "Currency updated!",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
/*  Delete Currency */
const deleteCurrency = async (req, res) => {
  try {
    const existing = await Currency.findById(req.params.cid);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: "Currency not found.",
      });
    }
    if (existing.code.toUpperCase() === "INR" || existing.base === true) {
      return res.status(400).json({
        success: false,
        message: "INR base currency cannot be deleted.",
      });
    }

    const currency = await Currency.findByIdAndDelete(req.params.cid);

    res.status(204).json({
      success: true,
      data: currency,
      message: "Currency deleted!",
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAdminCurrencies,
  getCurrency,
  createCurrency,
  updateCurrency,
  deleteCurrency,
};
