"use strict";
const mongoose = require("mongoose");
const Order = require("../../models/Order");
const Booking = require("../../models/Booking");
const User = require("../../models/User");
const Product = require("../../models/Product");
const Category = require("../../models/Category");
const Brand = require("../../models/Brand");
const Shop = require("../../models/Shop");
const Review = require("../../models/Review");
const ServiceReview = require("../../models/ServiceReview");
const VendorReview = require("../../models/VendorReview");
const CouponCode = require("../../models/CouponCode");
const Notification = require("../../models/Notification");
const Payment = require("../../models/Payment");
const Language = require("../../models/Language");
const MasterService = require("../../models/MasterService");
require("../../models/Service");

const {
  getCached,
  setCached,
  buildCacheKey,
  normalizeState,
  normalizeCity,
  normalizeCountry,
  parseDateRange,
  getIstNow,
  istDayBoundsUtc,
  IST_OFFSET_MS,
  growthPct,
  safeRegex,
  toCsv,
  getCommissionConfig,
  matchesGeoFilters,
  inRange,
  toDateBucketKey,
  formatBucketLabel,
} = require("../../utils/analytics-util");

const isValidOrder = (o) => o.status !== "canceled" && o.status !== "cancelled" && o.status !== "returned";
const isValidBooking = (b) => b.status !== "cancelled" && b.status !== "payment_pending";
const isConfirmedBooking = (b) => ["accept", "upcoming", "ongoing", "completed"].includes(b.status);
const isCompletedOrder = (o) => o.status === "delivered";
const isCancelledOrder = (o) => o.status === "canceled" || o.status === "cancelled";

// Helper: load lightweight filtered dataset for analytics (cached 20s per query filter set)
async function loadFilteredData(query = {}) {
  const bypassCache = query.refresh === "1" || query.refresh === "true";
  const cacheKey = buildCacheKey("__raw__", {
    category: query.category,
    bookingType: query.bookingType,
    bookingStatus: query.bookingStatus,
    paymentStatus: query.paymentStatus,
    paymentMethod: query.paymentMethod,
    pandit: query.pandit,
    vendor: query.vendor,
    user: query.user,
    eventType: query.eventType,
    language: query.language,
    device: query.device,
    source: query.source,
    coupon: query.coupon,
    referral: query.referral,
    city: query.city,
    state: query.state,
    country: query.country,
    search: query.search,
  });

  if (!bypassCache) {
    const hit = getCached(cacheKey);
    if (hit) return hit;
  }

  const [
    orders,
    bookings,
    users,
    products,
    categories,
    brands,
    shops,
    reviews,
    serviceReviews,
    vendorReviews,
    coupons,
    payments,
    commissionCfg,
  ] = await Promise.all([
    Order.find({})
      .select("orderNo paymentMethod subTotal total totalItems shipping tax discount currency status paymentStatus items user createdAt")
      .lean(),
    Booking.find({})
      .select("bookingID customer vendor service poojaType package dateTime duration address language status paymentAmount couponCode discount pujaCombo createdAt")
      .lean(),
    User.find({})
      .select("firstName lastName email phone role status gender city state country deviceType isVerified referred_by referral_code wishlist cart recentProducts experience language dateOfBirth services createdAt updatedAt")
      .lean(),
    Product.find({})
      .select("name slug status type deliveryType price salePrice stockQuantity sold likes category subCategory brand shop images createdAt")
      .lean(),
    Category.find({}).select("name slug").lean(),
    Brand.find({}).select("name slug").lean(),
    Shop.find({}).select("name slug status shopType vendor rating ratingCount address createdAt").lean(),
    Review.find({}).select("user product review rating isPurchased createdAt").lean(),
    ServiceReview.find({}).select("user service review rating createdAt").lean(),
    VendorReview.find({}).select("vendor customer booking review rating createdAt").lean(),
    CouponCode.find({}).select("name code discount type usedBy expire").lean(),
    Payment.find({}).lean(),
    getCommissionConfig(),
  ]);

  const userMap = new Map(users.map((u) => [String(u._id), u]));
  const productMap = new Map(products.map((p) => [String(p._id), p]));
  const categoryMap = new Map(categories.map((c) => [String(c._id), c.name]));
  const brandMap = new Map(brands.map((b) => [String(b._id), b.name]));
  const shopMap = new Map(shops.map((s) => [String(s._id), s]));

  // Normalize geo & apply global non-date filters
  const qSearch = query.search ? String(query.search).trim().toLowerCase() : "";
  const qCategory = query.category && query.category !== "all" ? String(query.category) : null;
  const qBookingType = query.bookingType && query.bookingType !== "all" ? String(query.bookingType).toLowerCase() : null;
  const qBookingStatus = query.bookingStatus && query.bookingStatus !== "all" ? String(query.bookingStatus).toLowerCase() : null;
  const qOrderStatus = query.orderStatus && query.orderStatus !== "all" ? String(query.orderStatus).toLowerCase() : null;
  const qPaymentStatus = query.paymentStatus && query.paymentStatus !== "all" ? String(query.paymentStatus).toLowerCase() : null;
  const qPaymentMethod = query.paymentMethod && query.paymentMethod !== "all" ? String(query.paymentMethod).toLowerCase() : null;
  const qPandit = query.pandit && query.pandit !== "all" ? String(query.pandit) : null;
  const qVendor = query.vendor && query.vendor !== "all" ? String(query.vendor) : null;
  const qUser = query.user && query.user !== "all" ? String(query.user) : null;
  const qEventType = query.eventType && query.eventType !== "all" ? String(query.eventType).toLowerCase() : null;
  const qLanguage = query.language && query.language !== "all" ? String(query.language).toLowerCase() : null;
  const qDevice = query.device && query.device !== "all" ? String(query.device).toLowerCase() : null;
  const qSource = query.source && query.source !== "all" ? String(query.source).toLowerCase() : null;
  const qCoupon = query.coupon && query.coupon !== "all" ? String(query.coupon).toLowerCase() : null;
  const qReferral = query.referral && query.referral !== "all" ? String(query.referral).toLowerCase() : null;

  const matchesUserMeta = (uid) => {
    const u = userMap.get(String(uid));
    if (qDevice && String(u?.deviceType || "unknown").toLowerCase() !== qDevice) return false;
    if (qSource) {
      const src = u?.referred_by ? "referral" : "direct";
      if (src !== qSource) return false;
    }
    if (qReferral && String(u?.referred_by || "").toLowerCase() !== qReferral) return false;
    return true;
  };

  const filteredOrders = orders.filter((o) => {
    if (!matchesGeoFilters(o.user?.state, o.user?.city, o.user?.country, query)) return false;
    if (qOrderStatus && String(o.status || "").toLowerCase() !== qOrderStatus) return false;
    if (qPaymentStatus && String(o.paymentStatus || "").toLowerCase() !== qPaymentStatus) return false;
    if (qPaymentMethod && String(o.paymentMethod || "").toLowerCase() !== qPaymentMethod) return false;
    if (qUser && String(o.user?._id) !== qUser) return false;
    if (qVendor && !(o.items || []).some((it) => String(it.shop) === qVendor)) return false;
    if (qCategory) {
      const hasCat = (o.items || []).some((it) => {
        const prod = productMap.get(String(it.pid));
        return prod && String(prod.category) === qCategory;
      });
      if (!hasCat) return false;
    }
    if (qCoupon) return false; // Orders schema has no couponCode field
    if (qDevice || qSource || qReferral) {
      if (!matchesUserMeta(o.user?._id)) return false;
    }
    if (qSearch) {
      const hay = `${o.orderNo || ""} ${o.user?.firstName || ""} ${o.user?.lastName || ""} ${o.user?.city || ""} ${o.user?.state || ""} ${(o.items || []).map((i) => i.name).join(" ")}`.toLowerCase();
      if (!hay.includes(qSearch)) return false;
    }
    return true;
  });

  const filteredBookings = bookings.filter((b) => {
    if (!matchesGeoFilters(b.address?.state, b.address?.city, b.address?.country, query)) return false;
    if (qBookingStatus && String(b.status || "").toLowerCase() !== qBookingStatus) return false;
    if (qPaymentStatus) {
      const bPayStatus = b.status === "payment_pending" ? "pending" : b.status === "cancelled" ? "failed" : "paid";
      if (bPayStatus !== qPaymentStatus) return false;
    }
    if (qPaymentMethod && qPaymentMethod !== "razorpay") return false;
    if (qPandit && String(b.vendor) !== qPandit) return false;
    if (qVendor && String(b.vendor) !== qVendor) return false;
    if (qUser && String(b.customer) !== qUser) return false;
    if (qEventType && String(b.poojaType || "").toLowerCase() !== qEventType) return false;
    if (qBookingType) {
      const isCombo = Boolean(b.pujaCombo) || String(b.package || "").toLowerCase().startsWith("combo:");
      if (qBookingType === "combo" && !isCombo) return false;
      if (qBookingType === "standard" && isCombo) return false;
    }
    if (qLanguage) {
      const langs = (b.language || []).map((l) => String(l).toLowerCase());
      if (!langs.includes(qLanguage)) return false;
    }
    if (qCoupon && String(b.couponCode || "").toLowerCase() !== qCoupon) return false;
    if (qDevice || qSource || qReferral) {
      if (!matchesUserMeta(b.customer)) return false;
    }
    if (qSearch) {
      const pandit = userMap.get(String(b.vendor));
      const cust = userMap.get(String(b.customer));
      const hay = `${b.bookingID || ""} ${b.poojaType || ""} ${b.package || ""} ${b.address?.city || ""} ${b.address?.state || ""} ${pandit?.firstName || ""} ${pandit?.lastName || ""} ${cust?.firstName || ""} ${cust?.lastName || ""}`.toLowerCase();
      if (!hay.includes(qSearch)) return false;
    }
    return true;
  });

  const filteredUsers = users.filter((u) => {
    if (!matchesGeoFilters(u.state, u.city, u.country, query)) return false;
    if (qDevice && String(u.deviceType || "unknown").toLowerCase() !== qDevice) return false;
    if (qSource) {
      const src = u.referred_by ? "referral" : "direct";
      if (src !== qSource) return false;
    }
    if (qReferral && String(u.referred_by || "").toLowerCase() !== qReferral) return false;
    if (qLanguage) {
      const langs = Array.isArray(u.language)
        ? u.language.map((l) => String(l).toLowerCase())
        : u.language ? [String(u.language).toLowerCase()] : [];
      if (!langs.includes(qLanguage)) return false;
    }
    if (qSearch) {
      const hay = `${u.firstName || ""} ${u.lastName || ""} ${u.email || ""} ${u.city || ""} ${u.state || ""} ${u.role || ""}`.toLowerCase();
      if (!hay.includes(qSearch)) return false;
    }
    return true;
  });

  const filteredProducts = products.filter((p) => {
    if (qCategory && String(p.category) !== qCategory) return false;
    if (qVendor && String(p.shop) !== qVendor) return false;
    if (qSearch) {
      const hay = `${p.name || ""} ${p.slug || ""} ${categoryMap.get(String(p.category)) || ""} ${brandMap.get(String(p.brand)) || ""}`.toLowerCase();
      if (!hay.includes(qSearch)) return false;
    }
    return true;
  });

  const payload = {
    allOrders: orders,
    allBookings: bookings,
    allUsers: users,
    orders: filteredOrders,
    bookings: filteredBookings,
    users: filteredUsers,
    products: filteredProducts,
    allProducts: products,
    categories,
    brands,
    shops,
    reviews,
    serviceReviews,
    vendorReviews,
    coupons,
    payments,
    commissionCfg,
    userMap,
    productMap,
    categoryMap,
    brandMap,
    shopMap,
  };
  setCached(cacheKey, payload, 20 * 1000);
  return payload;
}

function buildTrendBuckets(items, dateField, valueFn, granularity, start, end) {
  const map = new Map();
  for (const item of items) {
    const dt = item[dateField];
    if (!dt || !inRange(dt, start, end)) continue;
    const key = toDateBucketKey(dt, granularity);
    map.set(key, (map.get(key) || 0) + Number(valueFn(item) || 0));
  }
  const keys = [...map.keys()].sort();
  return keys.map((k) => ({ key: k, label: formatBucketLabel(k, granularity), value: Number(map.get(k).toFixed(2)) }));
}

function autoGranularity(durationMs) {
  const days = durationMs / 86400000;
  if (days <= 31) return "day";
  if (days <= 120) return "week";
  if (days <= 730) return "month";
  return "quarter";
}

function groupCountAndSum(items, keyFn, valFn = () => 1) {
  const map = new Map();
  for (const it of items) {
    const key = keyFn(it) || "Unknown";
    const cur = map.get(key) || { label: key, count: 0, value: 0 };
    cur.count += 1;
    cur.value += Number(valFn(it) || 0);
    map.set(key, cur);
  }
  return [...map.values()].map((r) => ({ ...r, value: Number(r.value.toFixed(2)) }));
}

function makeSparkline(orders, bookings, metricFn, days = 12) {
  const istNow = getIstNow();
  const points = [];
  for (let i = days - 1; i >= 0; i--) {
    const target = new Date(Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate() - i));
    const { start, end } = istDayBoundsUtc(target);
    const os = orders.filter((o) => inRange(o.createdAt, start, end));
    const bs = bookings.filter((b) => inRange(b.createdAt, start, end));
    points.push(Number(metricFn(os, bs).toFixed(2)));
  }
  return points;
}

// =============================================================================
// 1. GET /api/admin/analytics/meta — Dynamic filter options straight from DB
// =============================================================================
exports.getMeta = async (req, res) => {
  try {
    const key = "__analytics_meta__";
    if (req.query.refresh !== "1") {
      const hit = getCached(key);
      if (hit) return res.status(200).json({ success: true, data: hit });
    }
    const [d, languages, masterServices] = await Promise.all([
      loadFilteredData({}),
      Language.find({ status: { $ne: false } }).select("name slug code").lean(),
      MasterService.find({}).select("name").lean(),
    ]);

    const cities = new Set();
    const states = new Set();
    const countries = new Set();
    const poojaTypes = new Set();
    const coupons = new Set();
    const referrals = new Set();
    const langs = new Set(languages.map((l) => l.name));

    for (const o of d.allOrders) {
      const ct = normalizeCity(o.user?.city);
      const st = normalizeState(o.user?.state, o.user?.city);
      if (ct !== "Unknown") cities.add(ct);
      if (st !== "Unknown") states.add(st);
      countries.add(normalizeCountry(o.user?.country));
    }
    for (const b of d.allBookings) {
      const ct = normalizeCity(b.address?.city);
      const st = normalizeState(b.address?.state, b.address?.city);
      if (ct !== "Unknown") cities.add(ct);
      if (st !== "Unknown") states.add(st);
      countries.add(normalizeCountry(b.address?.country));
      if (b.poojaType) poojaTypes.add(b.poojaType);
      if (b.couponCode) coupons.add(b.couponCode);
      for (const l of b.language || []) langs.add(String(l));
    }
    for (const u of d.allUsers) {
      const ct = normalizeCity(u.city);
      const st = normalizeState(u.state, u.city);
      if (ct !== "Unknown") cities.add(ct);
      if (st !== "Unknown") states.add(st);
      if (u.country) countries.add(normalizeCountry(u.country));
      if (u.referred_by) referrals.add(u.referred_by);
    }
    for (const c of d.coupons) if (c.code) coupons.add(c.code);
    for (const ms of masterServices) if (ms.name) poojaTypes.add(ms.name);

    const pandits = d.allUsers
      .filter((u) => u.role === "vendor")
      .map((u) => ({ _id: u._id, name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.email }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const customers = d.allUsers
      .filter((u) => u.role === "user")
      .map((u) => ({ _id: u._id, name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.email }))
      .sort((a, b) => a.name.localeCompare(b.name));

    const data = {
      cities: [...cities].sort(),
      states: [...states].sort(),
      countries: [...countries].sort(),
      categories: d.categories.map((c) => ({ _id: c._id, name: c.name })).sort((a, b) => a.name.localeCompare(b.name)),
      vendors: d.shops.map((s) => ({ _id: s._id, name: s.name || s.slug || "Shop" })),
      pandits,
      users: customers,
      eventTypes: [...poojaTypes].sort(),
      languages: [...langs].filter(Boolean).sort((a, b) => a.localeCompare(b)),
      coupons: [...coupons].sort(),
      referrals: [...referrals].sort(),
      bookingStatuses: ["payment_pending", "pending", "accept", "upcoming", "ongoing", "completed", "cancelled"],
      orderStatuses: ["pending", "accepted", "on-the-way", "delivered", "returned", "canceled"],
      paymentStatuses: ["pending", "paid", "failed"],
      paymentMethods: ["Razorpay", "COD", "Stripe", "PayPal"],
      deviceTypes: ["android", "ios", "web", "unknown"],
      commissionRatePct: d.commissionCfg.commissionRatePct,
      shippingFee: d.commissionCfg.shippingFee,
      dataAvailability: {
        supportTickets: false,
        withdrawals: false,
        walletBalance: false,
        subscriptions: false,
        liveVisitors: false,
        productViews: false,
        bookingResponseTime: false,
      },
    };
    setCached(key, data, 60 * 1000);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("analytics.getMeta error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =============================================================================
// 2. GET /api/admin/analytics/overview — All KPIs + sparklines + core trends
// =============================================================================
exports.getOverview = async (req, res) => {
  try {
    const bypass = req.query.refresh === "1";
    const key = buildCacheKey("overview", req.query);
    if (!bypass) {
      const hit = getCached(key);
      if (hit) return res.status(200).json({ success: true, data: hit });
    }

    const d = await loadFilteredData(req.query);
    const range = parseDateRange(req.query);
    const istNow = getIstNow();
    const todayB = istDayBoundsUtc(istNow);
    const yestB = istDayBoundsUtc(new Date(Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate() - 1)));
    const weekB = { start: istDayBoundsUtc(new Date(Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), istNow.getUTCDate() - 6))).start, end: todayB.end };
    const monthB = { start: istDayBoundsUtc(new Date(Date.UTC(istNow.getUTCFullYear(), istNow.getUTCMonth(), 1))).start, end: todayB.end };
    const yearB = { start: istDayBoundsUtc(new Date(Date.UTC(istNow.getUTCFullYear(), 0, 1))).start, end: todayB.end };

    const revBetween = (s, e) => {
      const oRev = d.orders.filter((o) => inRange(o.createdAt, s, e) && isValidOrder(o)).reduce((a, o) => a + Number(o.total || 0), 0);
      const bRev = d.bookings.filter((b) => inRange(b.createdAt, s, e) && isValidBooking(b)).reduce((a, b) => a + Number(b.paymentAmount || 0), 0);
      return Number((oRev + bRev).toFixed(2));
    };

    const currOrders = d.orders.filter((o) => inRange(o.createdAt, range.start, range.end));
    const prevOrders = d.orders.filter((o) => inRange(o.createdAt, range.prevStart, range.prevEnd));
    const currBookings = d.bookings.filter((b) => inRange(b.createdAt, range.start, range.end));
    const prevBookings = d.bookings.filter((b) => inRange(b.createdAt, range.prevStart, range.prevEnd));
    const currUsers = d.users.filter((u) => u.role === "user" && inRange(u.createdAt, range.start, range.end));
    const prevUsers = d.users.filter((u) => u.role === "user" && inRange(u.createdAt, range.prevStart, range.prevEnd));

    const validCurrOrders = currOrders.filter(isValidOrder);
    const validPrevOrders = prevOrders.filter(isValidOrder);
    const validCurrBookings = currBookings.filter(isValidBooking);
    const validPrevBookings = prevBookings.filter(isValidBooking);

    const currOrderRev = validCurrOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const prevOrderRev = validPrevOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const currBookRev = validCurrBookings.reduce((s, b) => s + Number(b.paymentAmount || 0), 0);
    const prevBookRev = validPrevBookings.reduce((s, b) => s + Number(b.paymentAmount || 0), 0);
    const totalRev = currOrderRev + currBookRev;
    const prevTotalRev = prevOrderRev + prevBookRev;

    const commRate = d.commissionCfg.commissionRatePct / 100;
    const commissionEarned = Number((totalRev * commRate).toFixed(2));
    const prevCommission = Number((prevTotalRev * commRate).toFixed(2));
    const shippingTotal = currOrders.reduce((s, o) => s + Number(o.shipping || 0), 0);
    const refundAmount = Number(
      (
        currOrders.filter((o) => o.status === "returned" || (isCancelledOrder(o) && o.paymentStatus === "paid")).reduce((s, o) => s + Number(o.total || 0), 0) +
        currBookings.filter((b) => b.status === "cancelled").reduce((s, b) => s + Number(b.paymentAmount || 0), 0)
      ).toFixed(2)
    );

    // Payments derived from orders + bookings (+ payments collection when populated)
    const paidOrders = currOrders.filter((o) => o.paymentStatus === "paid");
    const failedOrders = currOrders.filter((o) => o.paymentStatus === "failed");
    const paidBookings = currBookings.filter((b) => !["payment_pending", "cancelled"].includes(b.status));
    const failedBookings = currBookings.filter((b) => b.status === "cancelled");
    const successfulPayments = paidOrders.length + paidBookings.length;
    const failedPayments = failedOrders.length + failedBookings.length;

    // Ratings across all 3 review collections
    const allRatings = [...d.reviews, ...d.serviceReviews, ...d.vendorReviews].map((r) => Number(r.rating || 0)).filter((n) => n > 0);
    const avgRating = allRatings.length ? Number((allRatings.reduce((a, b) => a + b, 0) / allRatings.length).toFixed(2)) : 0;

    // Customer metrics (all-time loyalty & active cart abandonment)
    const allCustomers = d.users.filter((u) => u.role === "user");
    const activeCustomers = allCustomers.filter((u) => u.status === "active");
    const allPandits = d.users.filter((u) => u.role === "vendor");
    const activePandits = allPandits.filter((u) => u.status === "active");
    const verifiedPandits = allPandits.filter((u) => u.isVerified);
    const activeShops = d.shops.filter((s) => s.status === "approved");

    const customerTxCounts = new Map();
    for (const o of d.orders) {
      const id = String(o.user?._id || o.user?.email || "");
      if (id) customerTxCounts.set(id, (customerTxCounts.get(id) || 0) + 1);
    }
    for (const b of d.bookings) {
      const id = String(b.customer || "");
      if (id) customerTxCounts.set(id, (customerTxCounts.get(id) || 0) + 1);
    }
    const totalBuyers = customerTxCounts.size;
    const repeatBuyers = [...customerTxCounts.values()].filter((c) => c > 1).length;
    const repeatCustomersPct = totalBuyers ? Number(((repeatBuyers / totalBuyers) * 100).toFixed(1)) : 0;
    const conversionRate = allCustomers.length ? Number(((totalBuyers / allCustomers.length) * 100).toFixed(1)) : 0;

    const usersWithCart = allCustomers.filter((u) => Array.isArray(u.cart) && u.cart.length > 0).length;
    const abandonedCheckoutPct = (usersWithCart + currOrders.length) > 0
      ? Number(((usersWithCart / (usersWithCart + currOrders.length)) * 100).toFixed(1))
      : 0;

    const aov = validCurrOrders.length ? Number((currOrderRev / validCurrOrders.length).toFixed(2)) : 0;
    const prevAov = validPrevOrders.length ? Number((prevOrderRev / validPrevOrders.length).toFixed(2)) : 0;
    const abv = validCurrBookings.length ? Number((currBookRev / validCurrBookings.length).toFixed(2)) : 0;
    const prevAbv = validPrevBookings.length ? Number((prevBookRev / validPrevBookings.length).toFixed(2)) : 0;

    // Sparklines (last 12 days)
    const revSpark = makeSparkline(d.orders, d.bookings, (os, bs) =>
      os.filter(isValidOrder).reduce((a, o) => a + Number(o.total || 0), 0) +
      bs.filter(isValidBooking).reduce((a, b) => a + Number(b.paymentAmount || 0), 0)
    );
    const bookSpark = makeSparkline(d.orders, d.bookings, (_os, bs) => bs.length);
    const orderSpark = makeSparkline(d.orders, d.bookings, (os) => os.length);

    // Trend chart
    const gran = req.query.granularity || autoGranularity(range.durationMs);
    const revOrderTrend = buildTrendBuckets(validCurrOrders, "createdAt", (o) => o.total, gran, range.start, range.end);
    const revBookTrend = buildTrendBuckets(validCurrBookings, "createdAt", (b) => b.paymentAmount, gran, range.start, range.end);
    const bucketKeys = [...new Set([...revOrderTrend.map((x) => x.key), ...revBookTrend.map((x) => x.key)])].sort();
    const oTrendMap = new Map(revOrderTrend.map((x) => [x.key, x.value]));
    const bTrendMap = new Map(revBookTrend.map((x) => [x.key, x.value]));
    const revenueTrend = bucketKeys.map((k) => ({
      key: k,
      label: formatBucketLabel(k, gran),
      orders: oTrendMap.get(k) || 0,
      bookings: bTrendMap.get(k) || 0,
      total: Number(((oTrendMap.get(k) || 0) + (bTrendMap.get(k) || 0)).toFixed(2)),
    }));

    // Order & booking status breakdowns
    const orderStatuses = ["pending", "accepted", "on-the-way", "delivered", "returned", "canceled"].map((st) => ({
      status: st,
      count: currOrders.filter((o) => o.status === st).length,
      value: Number(currOrders.filter((o) => o.status === st).reduce((a, o) => a + Number(o.total || 0), 0).toFixed(2)),
    }));

    const bookingStatuses = ["payment_pending", "pending", "accept", "upcoming", "ongoing", "completed", "cancelled"].map((st) => ({
      status: st,
      count: currBookings.filter((b) => b.status === st).length,
      value: Number(currBookings.filter((b) => b.status === st).reduce((a, b) => a + Number(b.paymentAmount || 0), 0).toFixed(2)),
    }));

    const bookingFunnel = [
      { stage: "Created", count: currBookings.length },
      { stage: "Requested", count: currBookings.filter((b) => b.status !== "payment_pending").length },
      { stage: "Confirmed", count: currBookings.filter(isConfirmedBooking).length },
      { stage: "Upcoming / Active", count: currBookings.filter((b) => ["ongoing", "upcoming", "completed"].includes(b.status)).length },
      { stage: "Completed", count: currBookings.filter((b) => b.status === "completed").length },
    ];

    const data = {
      range: { preset: range.preset, label: range.label, start: range.start, end: range.end, prevStart: range.prevStart, prevEnd: range.prevEnd },
      commissionRatePct: d.commissionCfg.commissionRatePct,
      kpis: {
        // Revenue
        todayRevenue: { value: revBetween(todayB.start, todayB.end), prev: revBetween(yestB.start, yestB.end), growth: growthPct(revBetween(todayB.start, todayB.end), revBetween(yestB.start, yestB.end)), spark: revSpark },
        yesterdayRevenue: { value: revBetween(yestB.start, yestB.end), prev: 0, growth: null, spark: revSpark.slice(0, -1) },
        weeklyRevenue: { value: revBetween(weekB.start, weekB.end), prev: totalRev, growth: null, spark: revSpark.slice(-7) },
        monthlyRevenue: { value: revBetween(monthB.start, monthB.end), prev: prevTotalRev, growth: growthPct(totalRev, prevTotalRev), spark: revSpark },
        yearlyRevenue: { value: revBetween(yearB.start, yearB.end), prev: prevTotalRev, growth: growthPct(totalRev, prevTotalRev), spark: revSpark },
        periodRevenue: { value: Number(totalRev.toFixed(2)), prev: Number(prevTotalRev.toFixed(2)), growth: growthPct(totalRev, prevTotalRev), spark: revSpark },

        // Bookings
        todayBookings: { value: d.bookings.filter((b) => inRange(b.createdAt, todayB.start, todayB.end)).length, prev: d.bookings.filter((b) => inRange(b.createdAt, yestB.start, yestB.end)).length, growth: growthPct(d.bookings.filter((b) => inRange(b.createdAt, todayB.start, todayB.end)).length, d.bookings.filter((b) => inRange(b.createdAt, yestB.start, yestB.end)).length), spark: bookSpark },
        totalBookings: { value: currBookings.length, prev: prevBookings.length, growth: growthPct(currBookings.length, prevBookings.length), spark: bookSpark },
        pendingBookings: { value: currBookings.filter((b) => b.status === "pending" || b.status === "payment_pending").length, prev: prevBookings.filter((b) => b.status === "pending" || b.status === "payment_pending").length, growth: growthPct(currBookings.filter((b) => b.status === "pending" || b.status === "payment_pending").length, prevBookings.filter((b) => b.status === "pending" || b.status === "payment_pending").length), spark: bookSpark },
        confirmedBookings: { value: currBookings.filter(isConfirmedBooking).length, prev: prevBookings.filter(isConfirmedBooking).length, growth: growthPct(currBookings.filter(isConfirmedBooking).length, prevBookings.filter(isConfirmedBooking).length), spark: bookSpark },
        completedBookings: { value: currBookings.filter((b) => b.status === "completed").length, prev: prevBookings.filter((b) => b.status === "completed").length, growth: growthPct(currBookings.filter((b) => b.status === "completed").length, prevBookings.filter((b) => b.status === "completed").length), spark: bookSpark },
        cancelledBookings: { value: currBookings.filter((b) => b.status === "cancelled").length, prev: prevBookings.filter((b) => b.status === "cancelled").length, growth: growthPct(currBookings.filter((b) => b.status === "cancelled").length, prevBookings.filter((b) => b.status === "cancelled").length), spark: bookSpark },

        // Orders
        todayOrders: { value: d.orders.filter((o) => inRange(o.createdAt, todayB.start, todayB.end)).length, prev: d.orders.filter((o) => inRange(o.createdAt, yestB.start, yestB.end)).length, growth: growthPct(d.orders.filter((o) => inRange(o.createdAt, todayB.start, todayB.end)).length, d.orders.filter((o) => inRange(o.createdAt, yestB.start, yestB.end)).length), spark: orderSpark },
        totalOrders: { value: currOrders.length, prev: prevOrders.length, growth: growthPct(currOrders.length, prevOrders.length), spark: orderSpark },
        pendingOrders: { value: currOrders.filter((o) => o.status === "pending").length, prev: prevOrders.filter((o) => o.status === "pending").length, growth: growthPct(currOrders.filter((o) => o.status === "pending").length, prevOrders.filter((o) => o.status === "pending").length), spark: orderSpark },
        completedOrders: { value: currOrders.filter(isCompletedOrder).length, prev: prevOrders.filter(isCompletedOrder).length, growth: growthPct(currOrders.filter(isCompletedOrder).length, prevOrders.filter(isCompletedOrder).length), spark: orderSpark },
        cancelledOrders: { value: currOrders.filter((o) => isCancelledOrder(o) || o.status === "returned").length, prev: prevOrders.filter((o) => isCancelledOrder(o) || o.status === "returned").length, growth: growthPct(currOrders.filter((o) => isCancelledOrder(o) || o.status === "returned").length, prevOrders.filter((o) => isCancelledOrder(o) || o.status === "returned").length), spark: orderSpark },

        // People & Catalog
        activeUsers: { value: activeCustomers.length, prev: allCustomers.length, growth: null },
        newUsers: { value: currUsers.length, prev: prevUsers.length, growth: growthPct(currUsers.length, prevUsers.length) },
        activePandits: { value: activePandits.length, prev: allPandits.length, growth: null },
        verifiedPandits: { value: verifiedPandits.length, prev: allPandits.length, growth: null },
        activeVendors: { value: activeShops.length, prev: d.shops.length, growth: null },
        products: { value: d.products.length },
        categories: { value: d.categories.length },
        brands: { value: d.brands.length },

        // Economics & Conversion
        averageOrderValue: { value: aov, prev: prevAov, growth: growthPct(aov, prevAov), spark: revSpark },
        averageBookingValue: { value: abv, prev: prevAbv, growth: growthPct(abv, prevAbv), spark: revSpark },
        averageRating: { value: avgRating, count: allRatings.length },
        commissionEarned: { value: commissionEarned, prev: prevCommission, growth: growthPct(commissionEarned, prevCommission), note: d.commissionCfg.commissionRatePct === 0 ? "Set rate in Admin Settings" : `${d.commissionCfg.commissionRatePct}% rate` },
        platformRevenue: { value: Number((commissionEarned + shippingTotal).toFixed(2)), prev: prevCommission, growth: growthPct(commissionEarned + shippingTotal, prevCommission) },
        refundAmount: { value: refundAmount },
        successfulPayments: { value: successfulPayments },
        failedPayments: { value: failedPayments },
        repeatCustomersPct: { value: repeatCustomersPct, note: `${repeatBuyers}/${totalBuyers} buyers` },
        conversionRate: { value: conversionRate, note: `${totalBuyers}/${allCustomers.length} users` },
        abandonedCheckoutPct: { value: abandonedCheckoutPct, note: `${usersWithCart} active carts` },

        // Honest unbacked metrics (no DB collection yet)
        walletBalance: { value: null, unsupported: true, note: "No wallet ledger in DB" },
        pendingWithdrawals: { value: null, unsupported: true, note: "No withdrawal model in DB" },
        completedWithdrawals: { value: null, unsupported: true, note: "No withdrawal model in DB" },
      },
      revenueTrend,
      orderStatuses,
      bookingStatuses,
      bookingFunnel,
      granularity: gran,
    };

    setCached(key, data);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("analytics.getOverview error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =============================================================================
// 3. GET /api/admin/analytics/bookings
// =============================================================================
exports.getBookings = async (req, res) => {
  try {
    const key = buildCacheKey("bookings", req.query);
    if (req.query.refresh !== "1") {
      const hit = getCached(key);
      if (hit) return res.status(200).json({ success: true, data: hit });
    }
    const d = await loadFilteredData(req.query);
    const range = parseDateRange(req.query);
    const list = d.bookings.filter((b) => inRange(b.createdAt, range.start, range.end));
    const gran = req.query.granularity || autoGranularity(range.durationMs);

    const trend = buildTrendBuckets(list, "createdAt", () => 1, gran, range.start, range.end);
    const byStatus = groupCountAndSum(list, (b) => b.status, (b) => b.paymentAmount);
    const byCity = groupCountAndSum(list, (b) => normalizeCity(b.address?.city), (b) => b.paymentAmount).sort((a, b) => b.count - a.count).slice(0, 12);
    const byState = groupCountAndSum(list, (b) => normalizeState(b.address?.state, b.address?.city), (b) => b.paymentAmount).sort((a, b) => b.count - a.count);
    const byCategory = groupCountAndSum(list, (b) => b.poojaType || "Other", (b) => b.paymentAmount).sort((a, b) => b.count - a.count).slice(0, 15);
    const byEventType = groupCountAndSum(
      list,
      (b) => (b.pujaCombo || String(b.package || "").toLowerCase().startsWith("combo:") ? "Puja Combo" : b.package === "Standard" ? "Standard Puja" : b.package || "Standard"),
      (b) => b.paymentAmount
    ).sort((a, b) => b.count - a.count).slice(0, 12);

    const langItems = [];
    for (const b of list) {
      const ls = Array.isArray(b.language) && b.language.length ? b.language : ["Unknown"];
      for (const l of ls) langItems.push({ lang: String(l).trim().replace(/\b\w/g, (c) => c.toUpperCase()), amt: b.paymentAmount });
    }
    const byLanguage = groupCountAndSum(langItems, (x) => x.lang, (x) => x.amt).sort((a, b) => b.count - a.count);

    // Time slots, peak hours (IST), weekday vs weekend, 7x24 heatmap
    const hours = new Array(24).fill(0);
    const slots = { "Early Morning (5–9 AM)": 0, "Morning (9 AM–12 PM)": 0, "Afternoon (12–4 PM)": 0, "Evening (4–8 PM)": 0, "Night (8 PM–5 AM)": 0 };
    let weekday = 0;
    let weekend = 0;
    const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    const heatmap = DAYS.map((day) => ({ name: day, data: new Array(24).fill(0).map((_, h) => ({ x: `${String(h).padStart(2, "0")}:00`, y: 0 })) }));

    for (const b of list) {
      const srcDate = b.dateTime || b.createdAt;
      if (!srcDate) continue;
      const ist = new Date(new Date(srcDate).getTime() + IST_OFFSET_MS);
      const hr = ist.getUTCHours();
      const dow = ist.getUTCDay();
      hours[hr] += 1;
      heatmap[dow].data[hr].y += 1;
      if (dow === 0 || dow === 6) weekend += 1;
      else weekday += 1;
      if (hr >= 5 && hr < 9) slots["Early Morning (5–9 AM)"] += 1;
      else if (hr >= 9 && hr < 12) slots["Morning (9 AM–12 PM)"] += 1;
      else if (hr >= 12 && hr < 16) slots["Afternoon (12–4 PM)"] += 1;
      else if (hr >= 16 && hr < 20) slots["Evening (4–8 PM)"] += 1;
      else slots["Night (8 PM–5 AM)"] += 1;
    }

    const panditMap = new Map();
    for (const b of list) {
      const pid = String(b.vendor || "");
      if (!pid) continue;
      const p = d.userMap.get(pid);
      const cur = panditMap.get(pid) || {
        id: pid,
        name: p ? `${p.firstName || ""} ${p.lastName || ""}`.trim() : "Unknown Pandit",
        bookings: 0,
        completed: 0,
        cancelled: 0,
        revenue: 0,
      };
      cur.bookings += 1;
      if (b.status === "completed") cur.completed += 1;
      if (b.status === "cancelled") cur.cancelled += 1;
      if (isValidBooking(b)) cur.revenue += Number(b.paymentAmount || 0);
      panditMap.set(pid, cur);
    }
    const topPandits = [...panditMap.values()]
      .sort((a, b) => b.bookings - a.bookings)
      .slice(0, 10)
      .map((x) => ({ ...x, revenue: Number(x.revenue.toFixed(2)) }));

    const cancelledCats = groupCountAndSum(
      list.filter((b) => b.status === "cancelled" || b.status === "payment_pending"),
      (b) => b.poojaType || "Other",
      (b) => b.paymentAmount
    ).sort((a, b) => b.count - a.count).slice(0, 10);

    const funnel = [
      { stage: "Created", count: list.length },
      { stage: "Requested", count: list.filter((b) => b.status !== "payment_pending").length },
      { stage: "Accepted / Confirmed", count: list.filter(isConfirmedBooking).length },
      { stage: "Upcoming / Ongoing", count: list.filter((b) => ["ongoing", "upcoming", "completed"].includes(b.status)).length },
      { stage: "Completed", count: list.filter((b) => b.status === "completed").length },
    ];

    const data = {
      total: list.length,
      trend,
      byStatus,
      byCity,
      byState,
      byCategory,
      byLanguage,
      byEventType,
      byTimeSlot: Object.entries(slots).map(([label, count]) => ({ label, count })),
      peakHours: hours.map((count, hour) => ({ hour: `${String(hour).padStart(2, "0")}:00`, count })),
      weekdayVsWeekend: [{ label: "Weekday", count: weekday }, { label: "Weekend", count: weekend }],
      heatmap,
      topPandits,
      mostCancelledCategories: cancelledCats,
      funnel,
      granularity: gran,
    };
    setCached(key, data);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("analytics.getBookings error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =============================================================================
// 4. GET /api/admin/analytics/orders
// =============================================================================
exports.getOrders = async (req, res) => {
  try {
    const key = buildCacheKey("orders", req.query);
    if (req.query.refresh !== "1") {
      const hit = getCached(key);
      if (hit) return res.status(200).json({ success: true, data: hit });
    }
    const d = await loadFilteredData(req.query);
    const range = parseDateRange(req.query);
    const list = d.orders.filter((o) => inRange(o.createdAt, range.start, range.end));
    const validList = list.filter(isValidOrder);
    const gran = req.query.granularity || autoGranularity(range.durationMs);

    const ordersTrend = buildTrendBuckets(list, "createdAt", () => 1, gran, range.start, range.end);
    const revenueTrend = buildTrendBuckets(validList, "createdAt", (o) => o.total, gran, range.start, range.end);
    const productsSold = validList.reduce((s, o) => s + Number(o.totalItems || 0), 0);

    // Revenue by product category from order line items
    const catStats = new Map();
    const prodSales = new Map();
    for (const o of validList) {
      for (const it of o.items || []) {
        const prod = d.productMap.get(String(it.pid));
        const catName = prod ? d.categoryMap.get(String(prod.category)) || "Uncategorized" : "Uncategorized";
        const qty = Number(it.quantity || 1);
        const amt = Number(it.total || it.subtotal || (it.price || 0) * qty);
        const cc = catStats.get(catName) || { label: catName, count: 0, value: 0 };
        cc.count += qty;
        cc.value += amt;
        catStats.set(catName, cc);
        const pk = String(it.pid || it.name);
        const ps = prodSales.get(pk) || { name: it.name || prod?.name || "Item", qty: 0, revenue: 0 };
        ps.qty += qty;
        ps.revenue += amt;
        prodSales.set(pk, ps);
      }
    }

    const ratingByProd = new Map();
    for (const r of d.reviews) {
      const k = String(r.product);
      const cur = ratingByProd.get(k) || { sum: 0, count: 0 };
      cur.sum += Number(r.rating || 0);
      cur.count += 1;
      ratingByProd.set(k, cur);
    }

    const enrichProd = (p) => {
      const rt = ratingByProd.get(String(p._id));
      return {
        _id: p._id,
        name: p.name,
        slug: p.slug,
        stockQuantity: Number(p.stockQuantity || 0),
        price: Number(p.salePrice || p.price || 0),
        sold: Number(p.sold || 0),
        likes: Number(p.likes || 0),
        rating: rt ? Number((rt.sum / rt.count).toFixed(2)) : 0,
        reviewCount: rt?.count || 0,
        image: p.images?.[0]?.url || null,
        status: p.status,
        createdAt: p.createdAt,
      };
    };

    const enriched = d.products.map(enrichProd);
    const rated = enriched.filter((p) => p.reviewCount > 0);

    // Wishlist counts from users.wishlist
    const wishCounts = new Map();
    for (const u of d.allUsers) {
      for (const pid of u.wishlist || []) {
        const k = String(pid);
        wishCounts.set(k, (wishCounts.get(k) || 0) + 1);
      }
    }
    const wishlisted = [...wishCounts.entries()]
      .map(([pid, count]) => ({ name: d.productMap.get(pid)?.name || "Deleted Product", count, productId: pid }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Cart abandonment from real users.cart
    const abandoned = d.users
      .filter((u) => Array.isArray(u.cart) && u.cart.length > 0)
      .map((u) => {
        const estValue = u.cart.reduce((s, item) => {
          const p = d.productMap.get(String(item.productId));
          return s + Number(p?.salePrice || p?.price || 0) * Number(item.quantity || 1);
        }, 0);
        return {
          userId: u._id,
          name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || "User",
          itemCount: u.cart.reduce((s, i) => s + Number(i.quantity || 1), 0),
          estimatedValue: Number(estValue.toFixed(2)),
        };
      })
      .sort((a, b) => b.estimatedValue - a.estimatedValue);

    const data = {
      total: list.length,
      productsSold,
      ordersTrend,
      revenueTrend,
      byStatus: groupCountAndSum(list, (o) => o.status, (o) => o.total),
      topCategories: [...catStats.values()].sort((a, b) => b.value - a.value).slice(0, 10).map((x) => ({ ...x, value: Number(x.value.toFixed(2)) })),
      topSellingProducts: [...enriched].sort((a, b) => b.sold - a.sold).slice(0, 10),
      orderLineTopProducts: [...prodSales.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 10).map((x) => ({ ...x, revenue: Number(x.revenue.toFixed(2)) })),
      lowStock: enriched.filter((p) => p.stockQuantity > 0 && p.stockQuantity < 30).sort((a, b) => a.stockQuantity - b.stockQuantity).slice(0, 15),
      outOfStock: enriched.filter((p) => p.stockQuantity <= 0).slice(0, 15),
      recentlyAdded: [...enriched].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10),
      highestRated: [...rated].sort((a, b) => b.rating - a.rating).slice(0, 10),
      worstRated: [...rated].sort((a, b) => a.rating - b.rating).slice(0, 10),
      mostLiked: [...enriched].filter((p) => p.likes > 0).sort((a, b) => b.likes - a.likes).slice(0, 10),
      wishlistedProducts: wishlisted,
      cartAbandonment: {
        usersCount: abandoned.length,
        totalItems: abandoned.reduce((s, x) => s + x.itemCount, 0),
        estimatedValue: Number(abandoned.reduce((s, x) => s + x.estimatedValue, 0).toFixed(2)),
        abandonmentRate: (abandoned.length + list.length) > 0 ? Number(((abandoned.length / (abandoned.length + list.length)) * 100).toFixed(1)) : 0,
        topCarts: abandoned.slice(0, 10),
      },
      viewsSupported: false,
      granularity: gran,
    };
    setCached(key, data);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("analytics.getOrders error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =============================================================================
// 5. GET /api/admin/analytics/revenue
// =============================================================================
exports.getRevenue = async (req, res) => {
  try {
    const key = buildCacheKey("revenue", req.query);
    if (req.query.refresh !== "1") {
      const hit = getCached(key);
      if (hit) return res.status(200).json({ success: true, data: hit });
    }
    const d = await loadFilteredData(req.query);
    const range = parseDateRange(req.query);
    const validOrders = d.orders.filter((o) => inRange(o.createdAt, range.start, range.end) && isValidOrder(o));
    const validBookings = d.bookings.filter((b) => inRange(b.createdAt, range.start, range.end) && isValidBooking(b));
    const allOrdersInRange = d.orders.filter((o) => inRange(o.createdAt, range.start, range.end));
    const allBookingsInRange = d.bookings.filter((b) => inRange(b.createdAt, range.start, range.end));

    const buildSeries = (gran) => {
      const oT = buildTrendBuckets(validOrders, "createdAt", (o) => o.total, gran, range.start, range.end);
      const bT = buildTrendBuckets(validBookings, "createdAt", (b) => b.paymentAmount, gran, range.start, range.end);
      const ks = [...new Set([...oT.map((x) => x.key), ...bT.map((x) => x.key)])].sort();
      const om = new Map(oT.map((x) => [x.key, x.value]));
      const bm = new Map(bT.map((x) => [x.key, x.value]));
      return ks.map((k) => ({
        key: k,
        label: formatBucketLabel(k, gran),
        orders: om.get(k) || 0,
        bookings: bm.get(k) || 0,
        total: Number(((om.get(k) || 0) + (bm.get(k) || 0)).toFixed(2)),
      }));
    };

    const byCategoryMap = new Map();
    for (const o of validOrders) {
      for (const it of o.items || []) {
        const prod = d.productMap.get(String(it.pid));
        const cn = prod ? d.categoryMap.get(String(prod.category)) || "Uncategorized" : "Uncategorized";
        byCategoryMap.set(cn, (byCategoryMap.get(cn) || 0) + Number(it.total || it.subtotal || 0));
      }
    }
    for (const b of validBookings) {
      const cn = `Puja: ${b.poojaType || "Other"}`;
      byCategoryMap.set(cn, (byCategoryMap.get(cn) || 0) + Number(b.paymentAmount || 0));
    }

    const combinedGeo = [
      ...validOrders.map((o) => ({ city: normalizeCity(o.user?.city), state: normalizeState(o.user?.state, o.user?.city), country: normalizeCountry(o.user?.country), amt: Number(o.total || 0) })),
      ...validBookings.map((b) => ({ city: normalizeCity(b.address?.city), state: normalizeState(b.address?.state, b.address?.city), country: normalizeCountry(b.address?.country), amt: Number(b.paymentAmount || 0) })),
    ];

    const byVendorMap = new Map();
    for (const o of validOrders) {
      for (const it of o.items || []) {
        const sh = d.shopMap.get(String(it.shop));
        const name = sh?.name || "Adhyatmah Store";
        byVendorMap.set(name, (byVendorMap.get(name) || 0) + Number(it.total || it.subtotal || 0));
      }
    }

    const byPanditMap = new Map();
    for (const b of validBookings) {
      const p = d.userMap.get(String(b.vendor));
      const name = p ? `${p.firstName || ""} ${p.lastName || ""}`.trim() : "Unknown Pandit";
      byPanditMap.set(name, (byPanditMap.get(name) || 0) + Number(b.paymentAmount || 0));
    }

    const orderRev = validOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const bookRev = validBookings.reduce((s, b) => s + Number(b.paymentAmount || 0), 0);
    const grossRev = orderRev + bookRev;
    const commRate = d.commissionCfg.commissionRatePct / 100;
    const commission = Number((grossRev * commRate).toFixed(2));
    const tax = Number(allOrdersInRange.reduce((s, o) => s + Number(o.tax || 0), 0).toFixed(2));
    const shipping = Number(allOrdersInRange.reduce((s, o) => s + Number(o.shipping || 0), 0).toFixed(2));
    const orderDiscount = Number(allOrdersInRange.reduce((s, o) => s + Number(o.discount || 0), 0).toFixed(2));
    const bookingDiscount = Number(allBookingsInRange.reduce((s, b) => s + Number(b.discount || 0), 0).toFixed(2));
    const refundOrders = allOrdersInRange.filter((o) => o.status === "returned" || (isCancelledOrder(o) && o.paymentStatus === "paid"));
    const refundBookings = allBookingsInRange.filter((b) => b.status === "cancelled");
    const refundTotal = Number(
      (refundOrders.reduce((s, o) => s + Number(o.total || 0), 0) + refundBookings.reduce((s, b) => s + Number(b.paymentAmount || 0), 0)).toFixed(2)
    );

    const couponUsage = groupCountAndSum(
      allBookingsInRange.filter((b) => b.couponCode),
      (b) => b.couponCode,
      (b) => b.discount || 0
    );

    const gatewayMap = new Map();
    for (const o of allOrdersInRange) {
      const m = o.paymentMethod || "Unknown";
      const cur = gatewayMap.get(m) || { label: m, count: 0, value: 0 };
      cur.count += 1;
      cur.value += Number(o.total || 0);
      gatewayMap.set(m, cur);
    }
    if (allBookingsInRange.length > 0) {
      const cur = gatewayMap.get("Booking Online (Razorpay)") || { label: "Booking Online (Razorpay)", count: 0, value: 0 };
      cur.count += allBookingsInRange.length;
      cur.value += allBookingsInRange.reduce((s, b) => s + Number(b.paymentAmount || 0), 0);
      gatewayMap.set("Booking Online (Razorpay)", cur);
    }

    const toTop = (m, lim = 12) =>
      [...m.entries()].map(([label, value]) => ({ label, value: Number(value.toFixed(2)) })).sort((a, b) => b.value - a.value).slice(0, lim);

    const data = {
      summary: {
        grossRevenue: Number(grossRev.toFixed(2)),
        orderRevenue: Number(orderRev.toFixed(2)),
        bookingRevenue: Number(bookRev.toFixed(2)),
        commissionRatePct: d.commissionCfg.commissionRatePct,
        commission,
        platformProfit: Number((commission + shipping).toFixed(2)),
        tax,
        shipping,
        discount: Number((orderDiscount + bookingDiscount).toFixed(2)),
        refundTotal,
        refundCount: refundOrders.length + refundBookings.length,
        netRevenue: Number((grossRev - refundTotal - orderDiscount - bookingDiscount).toFixed(2)),
      },
      trends: {
        daily: buildSeries("day"),
        weekly: buildSeries("week"),
        monthly: buildSeries("month"),
        quarterly: buildSeries("quarter"),
        yearly: buildSeries("year"),
      },
      byCategory: toTop(byCategoryMap, 12),
      byCity: groupCountAndSum(combinedGeo, (x) => x.city, (x) => x.amt).sort((a, b) => b.value - a.value).slice(0, 12),
      byState: groupCountAndSum(combinedGeo, (x) => x.state, (x) => x.amt).sort((a, b) => b.value - a.value),
      byCountry: groupCountAndSum(combinedGeo, (x) => x.country, (x) => x.amt).sort((a, b) => b.value - a.value),
      byVendor: toTop(byVendorMap, 10),
      byPandit: toTop(byPanditMap, 10),
      couponUsage,
      paymentGateways: [...gatewayMap.values()].map((x) => ({ ...x, value: Number(x.value.toFixed(2)) })).sort((a, b) => b.value - a.value),
    };
    setCached(key, data);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("analytics.getRevenue error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =============================================================================
// 6. GET /api/admin/analytics/users
// =============================================================================
exports.getUsers = async (req, res) => {
  try {
    const key = buildCacheKey("users", req.query);
    if (req.query.refresh !== "1") {
      const hit = getCached(key);
      if (hit) return res.status(200).json({ success: true, data: hit });
    }
    const d = await loadFilteredData(req.query);
    const range = parseDateRange(req.query);
    const customers = d.users.filter((u) => u.role === "user");
    const newUsers = customers.filter((u) => inRange(u.createdAt, range.start, range.end));
    const prevNewUsers = customers.filter((u) => inRange(u.createdAt, range.prevStart, range.prevEnd));
    const gran = req.query.granularity || autoGranularity(range.durationMs);

    // Returning vs New buyers
    const spendMap = new Map();
    for (const o of d.orders.filter(isValidOrder)) {
      const id = String(o.user?._id || "");
      if (!id) continue;
      const cur = spendMap.get(id) || { orders: 0, bookings: 0, spend: 0 };
      cur.orders += 1;
      cur.spend += Number(o.total || 0);
      spendMap.set(id, cur);
    }
    for (const b of d.bookings.filter(isValidBooking)) {
      const id = String(b.customer || "");
      if (!id) continue;
      const cur = spendMap.get(id) || { orders: 0, bookings: 0, spend: 0 };
      cur.bookings += 1;
      cur.spend += Number(b.paymentAmount || 0);
      spendMap.set(id, cur);
    }
    const returningBuyers = [...spendMap.values()].filter((x) => x.orders + x.bookings > 1).length;
    const oneTimeBuyers = [...spendMap.values()].filter((x) => x.orders + x.bookings === 1).length;

    // Age distribution from real dateOfBirth
    const ageBuckets = { "Under 18": 0, "18–24": 0, "25–34": 0, "35–44": 0, "45–54": 0, "55+": 0, Unknown: 0 };
    const nowYear = getIstNow().getUTCFullYear();
    for (const u of customers) {
      if (!u.dateOfBirth) {
        ageBuckets.Unknown += 1;
        continue;
      }
      const birthYear = new Date(u.dateOfBirth).getUTCFullYear();
      const age = nowYear - birthYear;
      if (isNaN(age) || age < 5 || age > 110) ageBuckets.Unknown += 1;
      else if (age < 18) ageBuckets["Under 18"] += 1;
      else if (age < 25) ageBuckets["18–24"] += 1;
      else if (age < 35) ageBuckets["25–34"] += 1;
      else if (age < 45) ageBuckets["35–44"] += 1;
      else if (age < 55) ageBuckets["45–54"] += 1;
      else ageBuckets["55+"] += 1;
    }

    const topCustomers = [...spendMap.entries()]
      .map(([id, st]) => {
        const u = d.userMap.get(id);
        return {
          id,
          name: u ? `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.email : "Customer",
          city: normalizeCity(u?.city),
          orders: st.orders,
          bookings: st.bookings,
          totalTx: st.orders + st.bookings,
          spend: Number(st.spend.toFixed(2)),
        };
      })
      .sort((a, b) => b.spend - a.spend)
      .slice(0, 10);

    const mostActive = [...topCustomers].sort((a, b) => b.totalTx - a.totalTx).slice(0, 10);

    const data = {
      summary: {
        totalUsers: customers.length,
        newUsers: newUsers.length,
        growth: growthPct(newUsers.length, prevNewUsers.length),
        returningUsers: returningBuyers,
        oneTimeBuyers,
        activeUsers: customers.filter((u) => u.status === "active").length,
        inactiveUsers: customers.filter((u) => u.status !== "active").length,
      },
      registrationTrend: buildTrendBuckets(customers, "createdAt", () => 1, gran, range.start, range.end),
      gender: groupCountAndSum(customers, (u) => (u.gender ? String(u.gender).replace(/\b\w/g, (c) => c.toUpperCase()) : "Not Specified")),
      ageDistribution: Object.entries(ageBuckets).map(([label, count]) => ({ label, count })),
      byCountry: groupCountAndSum(customers, (u) => normalizeCountry(u.country)).sort((a, b) => b.count - a.count),
      byState: groupCountAndSum(customers, (u) => normalizeState(u.state, u.city)).sort((a, b) => b.count - a.count).slice(0, 12),
      byCity: groupCountAndSum(customers, (u) => normalizeCity(u.city)).sort((a, b) => b.count - a.count).slice(0, 12),
      devices: groupCountAndSum(customers, (u) => String(u.deviceType || "unknown").toUpperCase()),
      referralSources: groupCountAndSum(customers, (u) => (u.referred_by ? `Referred (${u.referred_by})` : "Direct")).sort((a, b) => b.count - a.count).slice(0, 10),
      topCustomers,
      mostActiveUsers: mostActive,
    };
    setCached(key, data);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("analytics.getUsers error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =============================================================================
// 7. GET /api/admin/analytics/pandits
// =============================================================================
exports.getPandits = async (req, res) => {
  try {
    const key = buildCacheKey("pandits", req.query);
    if (req.query.refresh !== "1") {
      const hit = getCached(key);
      if (hit) return res.status(200).json({ success: true, data: hit });
    }
    const d = await loadFilteredData(req.query);
    const range = parseDateRange(req.query);
    const pandits = d.users.filter((u) => u.role === "vendor");
    const listBookings = d.bookings.filter((b) => inRange(b.createdAt, range.start, range.end));

    const revByVendor = new Map();
    for (const r of d.vendorReviews) {
      const k = String(r.vendor);
      const cur = revByVendor.get(k) || { sum: 0, count: 0 };
      cur.sum += Number(r.rating || 0);
      cur.count += 1;
      revByVendor.set(k, cur);
    }

    const perf = pandits.map((p) => {
      const pid = String(p._id);
      const bs = listBookings.filter((b) => String(b.vendor) === pid);
      const accepted = bs.filter(isConfirmedBooking).length;
      const cancelled = bs.filter((b) => b.status === "cancelled").length;
      const completed = bs.filter((b) => b.status === "completed").length;
      const rev = bs.filter(isValidBooking).reduce((s, b) => s + Number(b.paymentAmount || 0), 0);
      const rt = revByVendor.get(pid);
      return {
        id: pid,
        name: `${p.firstName || ""} ${p.lastName || ""}`.trim() || p.email,
        city: normalizeCity(p.city),
        state: normalizeState(p.state, p.city),
        status: p.status,
        isVerified: Boolean(p.isVerified),
        experience: p.experience || "N/A",
        servicesCount: Array.isArray(p.services) ? p.services.length : 0,
        bookings: bs.length,
        accepted,
        completed,
        cancelled,
        acceptanceRate: bs.length ? Number(((accepted / bs.length) * 100).toFixed(1)) : 0,
        cancellationRate: bs.length ? Number(((cancelled / bs.length) * 100).toFixed(1)) : 0,
        revenue: Number(rev.toFixed(2)),
        rating: rt ? Number((rt.sum / rt.count).toFixed(2)) : 0,
        reviewCount: rt?.count || 0,
      };
    });

    const totalB = perf.reduce((s, x) => s + x.bookings, 0);
    const totalAcc = perf.reduce((s, x) => s + x.accepted, 0);
    const totalCan = perf.reduce((s, x) => s + x.cancelled, 0);
    const rated = perf.filter((x) => x.reviewCount > 0);

    const data = {
      summary: {
        totalPandits: pandits.length,
        verifiedPandits: pandits.filter((p) => p.isVerified).length,
        pendingVerification: pandits.filter((p) => !p.isVerified).length,
        active: pandits.filter((p) => p.status === "active").length,
        inactive: pandits.filter((p) => p.status !== "active").length,
        acceptanceRate: totalB ? Number(((totalAcc / totalB) * 100).toFixed(1)) : 0,
        cancellationRate: totalB ? Number(((totalCan / totalB) * 100).toFixed(1)) : 0,
        avgResponseTime: null,
        avgResponseTimeSupported: false,
      },
      shopStatuses: groupCountAndSum(d.shops, (s) => s.status),
      topRated: [...rated].sort((a, b) => b.rating - a.rating).slice(0, 10),
      lowestRated: [...rated].sort((a, b) => a.rating - b.rating).slice(0, 10),
      mostBookings: [...perf].sort((a, b) => b.bookings - a.bookings).slice(0, 10),
      highestRevenue: [...perf].sort((a, b) => b.revenue - a.revenue).slice(0, 10),
      experienceDistribution: groupCountAndSum(pandits, (p) => (p.experience ? `${p.experience} yrs` : "Not Specified")).sort((a, b) => b.count - a.count).slice(0, 10),
    };
    setCached(key, data);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("analytics.getPandits error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =============================================================================
// 8. GET /api/admin/analytics/products
// =============================================================================
exports.getProducts = async (req, res) => {
  try {
    const key = buildCacheKey("products", req.query);
    if (req.query.refresh !== "1") {
      const hit = getCached(key);
      if (hit) return res.status(200).json({ success: true, data: hit });
    }
    const d = await loadFilteredData(req.query);
    const ratingByProd = new Map();
    for (const r of d.reviews) {
      const k = String(r.product);
      const cur = ratingByProd.get(k) || { sum: 0, count: 0 };
      cur.sum += Number(r.rating || 0);
      cur.count += 1;
      ratingByProd.set(k, cur);
    }

    let inventoryRetailValue = 0;
    let inventorySaleValue = 0;
    const catPerf = new Map();
    const brandPerf = new Map();

    const list = d.products.map((p) => {
      const stock = Math.max(0, Number(p.stockQuantity || 0));
      const retail = Number(p.price || 0);
      const sale = Number(p.salePrice || p.price || 0);
      inventoryRetailValue += stock * retail;
      inventorySaleValue += stock * sale;

      const catName = d.categoryMap.get(String(p.category)) || "Uncategorized";
      const cp = catPerf.get(catName) || { label: catName, products: 0, sold: 0, stock: 0, value: 0 };
      cp.products += 1;
      cp.sold += Number(p.sold || 0);
      cp.stock += stock;
      cp.value += stock * sale;
      catPerf.set(catName, cp);

      const bName = d.brandMap.get(String(p.brand)) || "Unbranded";
      const bp = brandPerf.get(bName) || { label: bName, products: 0, sold: 0, stock: 0, value: 0 };
      bp.products += 1;
      bp.sold += Number(p.sold || 0);
      bp.stock += stock;
      bp.value += stock * sale;
      brandPerf.set(bName, bp);

      const rt = ratingByProd.get(String(p._id));
      return {
        _id: p._id,
        name: p.name,
        slug: p.slug,
        category: catName,
        brand: bName,
        status: p.status,
        stockQuantity: Number(p.stockQuantity || 0),
        price: sale,
        sold: Number(p.sold || 0),
        likes: Number(p.likes || 0),
        rating: rt ? Number((rt.sum / rt.count).toFixed(2)) : 0,
        reviewCount: rt?.count || 0,
        inventoryValue: Number((stock * sale).toFixed(2)),
        image: p.images?.[0]?.url || null,
      };
    });

    const data = {
      summary: {
        totalProducts: list.length,
        published: list.filter((p) => p.status === "published").length,
        draft: list.filter((p) => p.status === "draft").length,
        lowStockCount: list.filter((p) => p.stockQuantity > 0 && p.stockQuantity < 30).length,
        outOfStockCount: list.filter((p) => p.stockQuantity <= 0).length,
        inventoryRetailValue: Number(inventoryRetailValue.toFixed(2)),
        inventorySaleValue: Number(inventorySaleValue.toFixed(2)),
        viewsSupported: false,
      },
      topSelling: [...list].sort((a, b) => b.sold - a.sold).slice(0, 10),
      leastSelling: [...list].sort((a, b) => a.sold - b.sold).slice(0, 10),
      mostLiked: [...list].filter((p) => p.likes > 0).sort((a, b) => b.likes - a.likes).slice(0, 10),
      highestRated: [...list].filter((p) => p.reviewCount > 0).sort((a, b) => b.rating - a.rating).slice(0, 10),
      lowStock: list.filter((p) => p.stockQuantity > 0 && p.stockQuantity < 30).sort((a, b) => a.stockQuantity - b.stockQuantity).slice(0, 20),
      outOfStock: list.filter((p) => p.stockQuantity <= 0).slice(0, 20),
      categoryPerformance: [...catPerf.values()].sort((a, b) => b.value - a.value).map((x) => ({ ...x, value: Number(x.value.toFixed(2)) })),
      brandPerformance: [...brandPerf.values()].sort((a, b) => b.value - a.value).map((x) => ({ ...x, value: Number(x.value.toFixed(2)) })),
    };
    setCached(key, data);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("analytics.getProducts error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =============================================================================
// 9. GET /api/admin/analytics/payments
// =============================================================================
exports.getPayments = async (req, res) => {
  try {
    const key = buildCacheKey("payments", req.query);
    if (req.query.refresh !== "1") {
      const hit = getCached(key);
      if (hit) return res.status(200).json({ success: true, data: hit });
    }
    const d = await loadFilteredData(req.query);
    const range = parseDateRange(req.query);
    const orders = d.orders.filter((o) => inRange(o.createdAt, range.start, range.end));
    const bookings = d.bookings.filter((b) => inRange(b.createdAt, range.start, range.end));
    const gran = req.query.granularity || autoGranularity(range.durationMs);

    // Combine orders + bookings into unified transaction stream
    const tx = [
      ...orders.map((o) => ({
        date: o.createdAt,
        amount: Number(o.total || 0),
        gateway: o.paymentMethod || "COD",
        status: o.status === "returned" ? "refunded" : o.paymentStatus === "paid" ? "successful" : o.paymentStatus === "failed" ? "failed" : "pending",
        source: "Order",
      })),
      ...bookings.map((b) => ({
        date: b.createdAt,
        amount: Number(b.paymentAmount || 0),
        gateway: "Razorpay (Booking)",
        status: b.status === "cancelled" ? "refunded" : b.status === "payment_pending" ? "pending" : "successful",
        source: "Booking",
      })),
    ];

    const sumBy = (st) => {
      const sub = tx.filter((t) => t.status === st);
      return { count: sub.length, amount: Number(sub.reduce((a, t) => a + t.amount, 0).toFixed(2)) };
    };
    const successful = sumBy("successful");
    const pending = sumBy("pending");
    const failed = sumBy("failed");
    const refunded = sumBy("refunded");
    const completedTx = successful.count + failed.count;
    const successRate = completedTx > 0 ? Number(((successful.count / completedTx) * 100).toFixed(1)) : 0;
    const avgTxValue = tx.length ? Number((tx.reduce((a, t) => a + t.amount, 0) / tx.length).toFixed(2)) : 0;

    const data = {
      summary: {
        totalTransactions: tx.length,
        successful,
        pending,
        failed,
        refunded,
        successRate,
        avgTransactionValue: avgTxValue,
        vendorPayoutRecords: d.payments.length,
      },
      gatewayWise: groupCountAndSum(tx, (t) => t.gateway, (t) => t.amount).sort((a, b) => b.value - a.value),
      trend: buildTrendBuckets(tx, "date", (t) => t.amount, gran, range.start, range.end),
      countTrend: buildTrendBuckets(tx, "date", () => 1, gran, range.start, range.end),
    };
    setCached(key, data);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("analytics.getPayments error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =============================================================================
// 10. GET /api/admin/analytics/geo — India state-level matrix
// =============================================================================
exports.getGeo = async (req, res) => {
  try {
    const key = buildCacheKey("geo", req.query);
    if (req.query.refresh !== "1") {
      const hit = getCached(key);
      if (hit) return res.status(200).json({ success: true, data: hit });
    }
    const d = await loadFilteredData(req.query);
    const range = parseDateRange(req.query);
    const stateMap = new Map();
    const ensure = (st) => {
      if (!stateMap.has(st)) {
        stateMap.set(st, { state: st, bookings: 0, bookingRevenue: 0, orders: 0, orderRevenue: 0, totalRevenue: 0, users: 0, pandits: 0, vendors: 0 });
      }
      return stateMap.get(st);
    };

    for (const b of d.bookings.filter((x) => inRange(x.createdAt, range.start, range.end))) {
      const row = ensure(normalizeState(b.address?.state, b.address?.city));
      row.bookings += 1;
      if (isValidBooking(b)) row.bookingRevenue += Number(b.paymentAmount || 0);
    }
    for (const o of d.orders.filter((x) => inRange(x.createdAt, range.start, range.end))) {
      const row = ensure(normalizeState(o.user?.state, o.user?.city));
      row.orders += 1;
      if (isValidOrder(o)) row.orderRevenue += Number(o.total || 0);
    }
    for (const u of d.users) {
      const row = ensure(normalizeState(u.state, u.city));
      if (u.role === "user") row.users += 1;
      else if (u.role === "vendor") row.pandits += 1;
    }
    for (const s of d.shops) {
      const row = ensure(normalizeState(s.address?.state, s.address?.city));
      row.vendors += 1;
    }

    const states = [...stateMap.values()]
      .map((r) => ({
        ...r,
        bookingRevenue: Number(r.bookingRevenue.toFixed(2)),
        orderRevenue: Number(r.orderRevenue.toFixed(2)),
        totalRevenue: Number((r.bookingRevenue + r.orderRevenue).toFixed(2)),
      }))
      .sort((a, b) => b.totalRevenue - a.totalRevenue || b.bookings - a.bookings);

    const data = { states };
    setCached(key, data);
    return res.status(200).json({ success: true, data });
  } catch (error) {
    console.error("analytics.getGeo error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =============================================================================
// 11. GET /api/admin/analytics/realtime — Live operational streams
// =============================================================================
exports.getRealtime = async (req, res) => {
  try {
    const [notifications, orders, bookings, users, reviews, serviceReviews, vendorReviews, activeCartUsers] = await Promise.all([
      Notification.find({}).sort({ createdAt: -1 }).limit(10).lean(),
      Order.find({}).sort({ createdAt: -1 }).limit(10).select("orderNo total status paymentStatus paymentMethod user.firstName user.lastName user.city createdAt").lean(),
      Booking.find({}).sort({ createdAt: -1 }).limit(10).select("bookingID poojaType status paymentAmount address.city customer vendor createdAt").populate("customer", "firstName lastName").populate("vendor", "firstName lastName").lean(),
      User.find({ role: "user" }).sort({ createdAt: -1 }).limit(10).select("firstName lastName email city state deviceType status createdAt").lean(),
      Review.find({}).sort({ createdAt: -1 }).limit(5).populate("user", "firstName lastName").populate("product", "name").lean(),
      ServiceReview.find({}).sort({ createdAt: -1 }).limit(5).populate("user", "firstName lastName").populate("service", "poojaType").lean(),
      VendorReview.find({}).sort({ createdAt: -1 }).limit(5).populate("customer", "firstName lastName").populate("vendor", "firstName lastName").lean(),
      User.find({ "cart.0": { $exists: true } }).sort({ updatedAt: -1 }).limit(8).select("firstName lastName city cart updatedAt").lean(),
    ]);

    const latestPayments = [
      ...orders.filter((o) => o.paymentStatus === "paid").map((o) => ({
        id: o._id, ref: o.orderNo, type: "Order", amount: o.total, method: o.paymentMethod, status: o.paymentStatus, createdAt: o.createdAt,
      })),
      ...bookings.filter((b) => !["payment_pending", "cancelled"].includes(b.status)).map((b) => ({
        id: b._id, ref: b.bookingID, type: "Booking", amount: b.paymentAmount, method: "Razorpay", status: "paid", createdAt: b.createdAt,
      })),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);

    const latestReviews = [
      ...reviews.map((r) => ({ id: r._id, type: "Product", target: r.product?.name || "Product", author: `${r.user?.firstName || ""} ${r.user?.lastName || ""}`.trim() || "User", rating: r.rating, comment: r.review, createdAt: r.createdAt })),
      ...serviceReviews.map((r) => ({ id: r._id, type: "Service", target: r.service?.poojaType || "Puja", author: `${r.user?.firstName || ""} ${r.user?.lastName || ""}`.trim() || "User", rating: r.rating, comment: r.review, createdAt: r.createdAt })),
      ...vendorReviews.map((r) => ({ id: r._id, type: "Pandit", target: `${r.vendor?.firstName || ""} ${r.vendor?.lastName || ""}`.trim() || "Pandit", author: `${r.customer?.firstName || ""} ${r.customer?.lastName || ""}`.trim() || "User", rating: r.rating, comment: r.review, createdAt: r.createdAt })),
    ].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 10);

    return res.status(200).json({
      success: true,
      data: {
        generatedAt: new Date().toISOString(),
        notifications,
        latestOrders: orders,
        latestBookings: bookings,
        latestPayments,
        latestUsers: users,
        latestReviews,
        activeCarts: activeCartUsers.map((u) => ({
          _id: u._id,
          name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || "Customer",
          city: normalizeCity(u.city),
          items: u.cart.reduce((s, c) => s + Number(c.quantity || 1), 0),
          updatedAt: u.updatedAt,
        })),
        unsupported: {
          supportTickets: "No support ticket collection in DB",
          withdrawRequests: "No withdraw request collection in DB",
          liveVisitors: "No real-time visitor tracking stream configured",
        },
      },
    });
  } catch (error) {
    console.error("analytics.getRealtime error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// =============================================================================
// 12. GET /api/admin/analytics/table/:type — Paginated, sorted, searchable CSV
// =============================================================================
exports.getTable = async (req, res) => {
  try {
    const { type } = req.params;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(1000, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const sortBy = req.query.sortBy || "createdAt";
    const sortDir = req.query.sortDir === "asc" ? 1 : -1;
    const search = String(req.query.search || "").trim().toLowerCase();
    const statusFilter = req.query.status && req.query.status !== "all" ? String(req.query.status).toLowerCase() : null;
    const isExportCsv = req.query.export === "csv";

    const d = await loadFilteredData(req.query);
    const range = parseDateRange(req.query);

    let rows = [];
    let columns = [];

    if (type === "bookings" || type === "pending-bookings") {
      columns = [
        { key: "ref", label: "Booking ID" },
        { key: "customer", label: "Customer" },
        { key: "pandit", label: "Pandit" },
        { key: "poojaType", label: "Puja" },
        { key: "city", label: "City" },
        { key: "state", label: "State" },
        { key: "status", label: "Status" },
        { key: "amount", label: "Amount (INR)" },
        { key: "createdAt", label: "Created" },
      ];
      rows = d.bookings
        .filter((b) => inRange(b.createdAt, range.start, range.end))
        .filter((b) => (type === "pending-bookings" ? ["pending", "payment_pending"].includes(b.status) : true))
        .map((b) => {
          const c = d.userMap.get(String(b.customer));
          const p = d.userMap.get(String(b.vendor));
          return {
            _id: String(b._id),
            ref: b.bookingID || String(b._id).slice(-6),
            customer: c ? `${c.firstName || ""} ${c.lastName || ""}`.trim() : "Customer",
            pandit: p ? `${p.firstName || ""} ${p.lastName || ""}`.trim() : "Unassigned",
            poojaType: b.poojaType || "-",
            city: normalizeCity(b.address?.city),
            state: normalizeState(b.address?.state, b.address?.city),
            status: b.status,
            amount: Number(b.paymentAmount || 0),
            createdAt: b.createdAt,
          };
        });
    } else if (type === "orders" || type === "pending-orders") {
      columns = [
        { key: "ref", label: "Order No" },
        { key: "customer", label: "Customer" },
        { key: "items", label: "Items" },
        { key: "city", label: "City" },
        { key: "paymentMethod", label: "Method" },
        { key: "paymentStatus", label: "Payment" },
        { key: "status", label: "Status" },
        { key: "amount", label: "Total (INR)" },
        { key: "createdAt", label: "Created" },
      ];
      rows = d.orders
        .filter((o) => inRange(o.createdAt, range.start, range.end))
        .filter((o) => (type === "pending-orders" ? o.status === "pending" : true))
        .map((o) => ({
          _id: String(o._id),
          ref: o.orderNo || String(o._id).slice(-6),
          customer: `${o.user?.firstName || ""} ${o.user?.lastName || ""}`.trim() || "Customer",
          items: Number(o.totalItems || (o.items || []).length),
          city: normalizeCity(o.user?.city),
          paymentMethod: o.paymentMethod || "-",
          paymentStatus: o.paymentStatus || "-",
          status: o.status || "-",
          amount: Number(o.total || 0),
          createdAt: o.createdAt,
        }));
    } else if (type === "users" || type === "pandits") {
      const targetRole = type === "users" ? "user" : "vendor";
      columns = [
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "city", label: "City" },
        { key: "state", label: "State" },
        { key: "device", label: "Device" },
        { key: "verified", label: "Verified" },
        { key: "status", label: "Status" },
        { key: "createdAt", label: "Joined" },
      ];
      rows = d.users
        .filter((u) => u.role === targetRole)
        .map((u) => ({
          _id: String(u._id),
          name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || "User",
          email: u.email || "-",
          city: normalizeCity(u.city),
          state: normalizeState(u.state, u.city),
          device: String(u.deviceType || "unknown"),
          verified: u.isVerified ? "Yes" : "No",
          status: u.status || "inactive",
          createdAt: u.createdAt,
        }));
    } else if (type === "vendors") {
      columns = [
        { key: "name", label: "Shop Name" },
        { key: "type", label: "Type" },
        { key: "city", label: "City" },
        { key: "state", label: "State" },
        { key: "rating", label: "Rating" },
        { key: "status", label: "Status" },
        { key: "createdAt", label: "Created" },
      ];
      rows = d.shops.map((s) => ({
        _id: String(s._id),
        name: s.name || s.slug || "Shop",
        type: s.shopType || "pandit",
        city: normalizeCity(s.address?.city),
        state: normalizeState(s.address?.state, s.address?.city),
        rating: Number(s.rating || 0),
        status: s.status || "pending",
        createdAt: s.createdAt,
      }));
    } else if (type === "reviews") {
      columns = [
        { key: "type", label: "Type" },
        { key: "target", label: "Item / Puja / Pandit" },
        { key: "author", label: "Reviewer" },
        { key: "rating", label: "Rating" },
        { key: "comment", label: "Comment" },
        { key: "createdAt", label: "Date" },
      ];
      rows = [
        ...d.reviews.map((r) => ({ _id: String(r._id), type: "Product", target: d.productMap.get(String(r.product))?.name || "Product", author: d.userMap.get(String(r.user))?.firstName || "User", rating: r.rating, comment: r.review || "", createdAt: r.createdAt })),
        ...d.serviceReviews.map((r) => ({ _id: String(r._id), type: "Service", target: "Puja Service", author: d.userMap.get(String(r.user))?.firstName || "User", rating: r.rating, comment: r.review || "", createdAt: r.createdAt })),
        ...d.vendorReviews.map((r) => ({ _id: String(r._id), type: "Pandit", target: d.userMap.get(String(r.vendor))?.firstName || "Pandit", author: d.userMap.get(String(r.customer))?.firstName || "User", rating: r.rating, comment: r.review || "", createdAt: r.createdAt })),
      ];
    } else if (type === "abandoned-carts") {
      columns = [
        { key: "name", label: "Customer" },
        { key: "city", label: "City" },
        { key: "items", label: "Items" },
        { key: "amount", label: "Est. Value (INR)" },
        { key: "createdAt", label: "Last Updated" },
      ];
      rows = d.users
        .filter((u) => Array.isArray(u.cart) && u.cart.length > 0)
        .map((u) => {
          const val = u.cart.reduce((s, i) => {
            const p = d.productMap.get(String(i.productId));
            return s + Number(p?.salePrice || p?.price || 0) * Number(i.quantity || 1);
          }, 0);
          return {
            _id: String(u._id),
            name: `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.email,
            city: normalizeCity(u.city),
            items: u.cart.reduce((s, i) => s + Number(i.quantity || 1), 0),
            amount: Number(val.toFixed(2)),
            createdAt: u.updatedAt || u.createdAt,
          };
        });
    } else if (type === "low-stock") {
      columns = [
        { key: "name", label: "Product" },
        { key: "category", label: "Category" },
        { key: "stock", label: "Stock" },
        { key: "sold", label: "Sold" },
        { key: "amount", label: "Price (INR)" },
        { key: "status", label: "Status" },
        { key: "createdAt", label: "Updated" },
      ];
      rows = d.products
        .filter((p) => Number(p.stockQuantity || 0) < 30)
        .map((p) => ({
          _id: String(p._id),
          name: p.name,
          category: d.categoryMap.get(String(p.category)) || "-",
          stock: Number(p.stockQuantity || 0),
          sold: Number(p.sold || 0),
          amount: Number(p.salePrice || p.price || 0),
          status: Number(p.stockQuantity || 0) <= 0 ? "out-of-stock" : "low-stock",
          createdAt: p.createdAt,
        }));
    } else {
      return res.status(400).json({ success: false, message: `Unsupported table type: ${type}` });
    }

    if (statusFilter) {
      rows = rows.filter((r) => String(r.status || r.type || "").toLowerCase() === statusFilter);
    }
    if (search) {
      rows = rows.filter((r) => Object.values(r).some((v) => String(v || "").toLowerCase().includes(search)));
    }

    rows.sort((a, b) => {
      const av = a[sortBy];
      const bv = b[sortBy];
      if (av === bv) return 0;
      if (av === undefined || av === null) return 1;
      if (bv === undefined || bv === null) return -1;
      if (sortBy === "createdAt") return (new Date(av).getTime() - new Date(bv).getTime()) * sortDir;
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * sortDir;
      return String(av).localeCompare(String(bv)) * sortDir;
    });

    if (isExportCsv) {
      const csv = toCsv(rows, columns);
      res.setHeader("Content-Type", "text/csv; charset=utf-8");
      res.setHeader("Content-Disposition", `attachment; filename="adhyatmah-${type}.csv"`);
      return res.status(200).send(csv);
    }

    const total = rows.length;
    const startIdx = (page - 1) * limit;
    const data = rows.slice(startIdx, startIdx + limit);

    return res.status(200).json({
      success: true,
      data,
      columns,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    });
  } catch (error) {
    console.error("analytics.getTable error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
