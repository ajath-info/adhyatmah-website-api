const Currency = require("../../models/Currencies");

/*  Get Currencies for User */
const getUserCurrencies = async (req, res) => {
  try {
    const currencies = await Currency.aggregate([
      {
        $match: {
          status: "active",
          code: "INR",
        },
      },
      {
        $project: {
          name: 1,
          code: 1,
          rate: 1,
          country: 1,
          base: 1,
        },
      },
      {
        $sort: { base: -1 },
      },
    ]);

    const mapped = currencies.length
      ? currencies.map((v) => ({
          ...v,
          code: "INR",
          name: v.name || "Indian Rupee",
          country: v.country || "India",
          base: true,
          rate: 1,
        }))
      : [
          {
            name: "Indian Rupee",
            code: "INR",
            country: "India",
            base: true,
            rate: 1,
          },
        ];

    res.status(200).json({
      success: true,
      data: mapped,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
module.exports = {
  getUserCurrencies,
};
