"use strict";
const express = require("express");
const router = express.Router();
const analytics = require("../../controllers/admin/analytics-controller");
const verifyToken = require("../../middlewares/jwt-middleware");
const { getAdmin } = require("../../middlewares/getAdmin-middleware");

const guard = [verifyToken, getAdmin];

router.get("/admin/analytics/meta", ...guard, analytics.getMeta);
router.get("/admin/analytics/overview", ...guard, analytics.getOverview);
router.get("/admin/analytics/bookings", ...guard, analytics.getBookings);
router.get("/admin/analytics/orders", ...guard, analytics.getOrders);
router.get("/admin/analytics/revenue", ...guard, analytics.getRevenue);
router.get("/admin/analytics/users", ...guard, analytics.getUsers);
router.get("/admin/analytics/pandits", ...guard, analytics.getPandits);
router.get("/admin/analytics/products", ...guard, analytics.getProducts);
router.get("/admin/analytics/payments", ...guard, analytics.getPayments);
router.get("/admin/analytics/geo", ...guard, analytics.getGeo);
router.get("/admin/analytics/realtime", ...guard, analytics.getRealtime);
router.get("/admin/analytics/table/:type", ...guard, analytics.getTable);

module.exports = router;
