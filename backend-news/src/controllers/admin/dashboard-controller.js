const Order = require("../../models/Order");
const User = require("../../models/User");
const Product = require("../../models/Product");
const Notifications = require("../../models/Notification");
const { getCommissionConfig, getIstNow, istDayBoundsUtc } = require("../../utils/analytics-util");

const calculateExpirationDate = (days) => {
  const now = new Date();
  return new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
};
/*  Get Dashboard Analytics by Admin (backward-compatible legacy endpoint) */
const getDashboardAnalyticsByAdmin = async (req, res) => {
  try {
    const { commissionRatePct } = await getCommissionConfig();
    const commissionRate = commissionRatePct / 100;
    const istNow = getIstNow();
    const getDaysInMonth = (month, year) => new Date(year, month, 0).getDate();
    const isValidOrder = (v) =>
      v.status !== "canceled" && v.status !== "cancelled" && v.status !== "returned";

    const getOrdersReport = (ordersByYears) =>
      [...new Array(12)].map(
        (_, i) =>
          ordersByYears?.filter(
            (v) => new Date(v.createdAt).getMonth() + 1 === i + 1
          ).length
      );

    const getIncomeReport = (prop, ordersByYears) => {
      if (prop === "week") {
        return [...new Array(7)].map((_, i) => {
          const targetIst = new Date(
            Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate() - (6 - i))
          );
          const { start, end } = istDayBoundsUtc(targetIst);
          return ordersByYears
            .filter((v) => {
              const t = new Date(v.createdAt).getTime();
              return t >= start.getTime() && t <= end.getTime() && isValidOrder(v);
            })
            .reduce((partialSum, a) => partialSum + Number(a.total || 0), 0);
        });
      }

      if (prop === "year") {
        return [...new Array(12)].map((_, i) =>
          ordersByYears
            .filter((v) => new Date(v.createdAt).getMonth() === i && isValidOrder(v))
            .reduce((partialSum, a) => partialSum + Number(a.total || 0), 0)
        );
      }

      const days = getDaysInMonth(istNow.getUTCMonth() + 1, istNow.getUTCFullYear());
      return [...new Array(days)].map((_, i) =>
        ordersByYears
          .filter(
            (v) =>
              new Date(v.createdAt).getMonth() === istNow.getUTCMonth() &&
              new Date(v.createdAt).getDate() === i + 1 &&
              isValidOrder(v)
          )
          .reduce((partialSum, a) => partialSum + Number(a.total || 0), 0)
      );
    };

    const totalUsers = await User.countDocuments({ role: "user" });
    const totalVendors = await User.countDocuments({ role: "vendor" });
    const totalPendingOrders = await Order.countDocuments({ status: "pending" });
    const totalProducts = await Product.countDocuments();

    const lastYearDate = calculateExpirationDate(-365);
    const todayDate = new Date();
    const ordersByYears = await Order.find({
      createdAt: { $gte: lastYearDate, $lte: todayDate },
    })
      .select(["createdAt", "status", "total"])
      .lean();

    const todayBounds = istDayBoundsUtc(istNow);
    const todaysOrders = ordersByYears.filter((v) => {
      const t = new Date(v.createdAt).getTime();
      return t >= todayBounds.start.getTime() && t <= todayBounds.end.getTime();
    });

    const bestSellingProducts = await Product.find().sort({ sold: -1 }).limit(5).lean();
    const weekIncome = getIncomeReport("week", ordersByYears);
    const monthIncome = getIncomeReport("month", ordersByYears);
    const yearIncome = getIncomeReport("year", ordersByYears);

    const data = {
      salesReport: getOrdersReport(ordersByYears),
      bestSellingProducts,
      ordersReport: [
        "pending",
        "accepted",
        "on-the-way",
        "delivered",
        "returned",
        "canceled",
      ].map((status) => ordersByYears.filter((v) => v.status === status).length),
      incomeReport: {
        week: weekIncome,
        month: monthIncome,
        year: yearIncome,
      },
      commissionReport: {
        week: weekIncome.map((value) => Number((value * commissionRate).toFixed(2))),
        month: monthIncome.map((value) => Number((value * commissionRate).toFixed(2))),
        year: yearIncome.map((value) => Number((value * commissionRate).toFixed(2))),
      },
      totalUsers,
      totalVendors,
      totalPendingOrders,
      totalProducts,
      dailyOrders: todaysOrders.length,
      dailyEarning: todaysOrders
        .filter(isValidOrder)
        .reduce((partialSum, order) => partialSum + Number(order.total || 0), 0),
    };
    res.status(200).json({ success: true, data });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};
/*  Get Low Stock Products by Admin */
const getAdminLowStockProductsByAdmin = async (req, res) => {
  try {
    const { page: pageQuery, limit: limitQuery } = req.query;

    const limit = parseInt(limitQuery) || 10;
    const page = parseInt(pageQuery) || 1;

    const skip = limit * (page - 1);

    const totalProducts = await Product.countDocuments({
      stockQuantity: { $lt: 30 },
    });

    const products = await Product.aggregate([
      {
        $match: {
          stockQuantity: { $lt: 30 },
        },
      },

      {
        $sort: {
          stockQuantity: -1,
        },
      },
      {
        $skip: skip,
      },
      {
        $limit: limit,
      },
      {
        $lookup: {
          from: "reviews",
          localField: "reviews",
          foreignField: "_id",
          as: "reviews",
        },
      },
      {
        $addFields: {
          averageRating: { $avg: "$reviews.rating" },
          image: { $arrayElemAt: ["$images", 0] },
        },
      },

      {
        $project: {
          image: { url: "$image.url" },
          name: 1,
          slug: 1,

          discount: 1,
          likes: 1,
          salePrice: 1,
          price: 1,
          averageRating: 1,
          vendor: 1,
          shop: 1,
          stockQuantity: 1,
          createdAt: 1,
        },
      },
    ]);

    res.status(200).json({
      success: true,
      data: products,
      total: totalProducts,
      count: Math.ceil(totalProducts / limit),
      currentPage: page,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};
// /*  Get Notifications (Admin) */
const getNotificationsByAdmin = async (req, res) => {
  try {
    const { page: pageQuery, limit: limitQuery } = req.query;

    const limit = parseInt(limitQuery) || 10;
    const page = parseInt(pageQuery) || 1;
    const skip = limit * (page - 1);

    const totalNotifications = await Notifications.countDocuments();

    const totalUnreadNotifications = await Notifications.countDocuments({
      opened: false,
    });

    const notifications = await Notifications.find({}, null, {
      limit: limit,
      skip: skip,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: notifications,
      totalNotifications: totalNotifications,
      totalUnread: totalUnreadNotifications,
      count: Math.ceil(totalUnreadNotifications / limit),
      currentPage: page,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getDashboardAnalyticsByAdmin,
  getAdminLowStockProductsByAdmin,
  getNotificationsByAdmin,
};
