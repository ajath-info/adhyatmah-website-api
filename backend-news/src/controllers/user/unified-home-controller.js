const mongoose = require("mongoose");
const Booking = require("../../models/Booking");
const BrandModel = require("../../models/Brand");
const Category = require("../../models/Category");
const CouponCode = require("../../models/CouponCode");
const Festival = require("../../models/Festival");
const Language = require("../../models/Language");
const MasterService = require("../../models/MasterService");
const Order = require("../../models/Order");
const Panchang = require("../../models/Panchang");
const Product = require("../../models/Product");
const Review = require("../../models/Review");
const Service = require("../../models/Service");
const ServiceReview = require("../../models/ServiceReview");
const VendorReview = require("../../models/VendorReview");
const Settings = require("../../models/Settings");
const User = require("../../models/User");
const { getSellerVendorIds } = require("../../utils/shop-util");

const getTodayIST = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const titleCase = (value = "") =>
  String(value)
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(" ");

const CITY_ALIASES = {
  "grater noida": "Greater Noida",
  "gretar noida": "Greater Noida",
  "greater noida west": "Greater Noida",
  "noida ext": "Greater Noida",
  "noida extension": "Greater Noida",
  bangalore: "Bengaluru",
  gurgaon: "Gurugram",
  "new delhi": "Delhi",
};

const normalizeCity = (raw = "") => {
  if (!raw || typeof raw !== "string") return "";
  // Ignore comma-separated multi-city lists or junk addresses
  if (raw.includes(",") || raw.length > 32) return "";
  const stripped = raw
    .replace(/[-–]\s*\d{5,6}\b/g, "")
    .replace(/\b\d{5,6}\b/g, "")
    .replace(/[^\p{L}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!stripped || stripped.length < 3) return "";
  const lower = stripped.toLowerCase();
  if (
    /^(block|sector|flat|plot|house|road|street|ward|test|na|null|none|unknown|sjjsjsj|stockton|uttar pradesh)\b/.test(lower) ||
    lower.includes("noida greater noida") ||
    stripped.split(" ").length > 3 ||
    !/[aeiou]/i.test(stripped)
  ) {
    return "";
  }
  return CITY_ALIASES[lower] || titleCase(stripped);
};

// Helper function to get products with variants and reviews
const getProductsWithVariants = async (
  matchQuery,
  limit = 8,
  sortSpec = { sold: -1 }
) => {
  return await Product.aggregate([
    { $match: matchQuery },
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
        variantWithLeastStock: {
          $reduce: {
            input: "$variants",
            initialValue: {
              stockQuantity: Number.MAX_VALUE,
              price: null,
              salePrice: null,
            },
            in: {
              $cond: [
                { $lt: ["$$this.stockQuantity", "$$value.stockQuantity"] },
                {
                  stockQuantity: "$$this.stockQuantity",
                  price: "$$this.price",
                  salePrice: "$$this.salePrice",
                },
                "$$value",
              ],
            },
          },
        },
      },
    },
    {
      $addFields: {
        stockQuantity: {
          $cond: [
            { $eq: ["$type", "variable"] },
            "$variantWithLeastStock.stockQuantity",
            "$stockQuantity",
          ],
        },
        price: {
          $cond: [
            { $eq: ["$type", "variable"] },
            "$variantWithLeastStock.price",
            "$price",
          ],
        },
        salePrice: {
          $cond: [
            { $eq: ["$type", "variable"] },
            "$variantWithLeastStock.salePrice",
            "$salePrice",
          ],
        },
      },
    },
    { $sort: sortSpec },
    { $limit: limit },
    {
      $project: {
        images: 1,
        name: 1,
        slug: 1,
        discount: 1,
        likes: 1,
        sold: 1,
        type: 1,
        salePrice: 1,
        price: 1,
        averageRating: 1,
        stockQuantity: 1,
        vendor: 1,
        shop: 1,
        createdAt: 1,
      },
    },
  ]);
};

// Helper function to get products for a specific category
const getCategoryProducts = async (categoryId, limit = 4) => {
  return await Product.aggregate([
    {
      $match: {
        category: new mongoose.Types.ObjectId(categoryId),
        status: "published",
      },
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
        variantWithLeastStock: {
          $reduce: {
            input: "$variants",
            initialValue: {
              stockQuantity: Number.MAX_VALUE,
              price: null,
              salePrice: null,
            },
            in: {
              $cond: [
                { $lt: ["$$this.stockQuantity", "$$value.stockQuantity"] },
                {
                  stockQuantity: "$$this.stockQuantity",
                  price: "$$this.price",
                  salePrice: "$$this.salePrice",
                },
                "$$value",
              ],
            },
          },
        },
      },
    },
    {
      $addFields: {
        stockQuantity: {
          $cond: [
            { $eq: ["$type", "variable"] },
            "$variantWithLeastStock.stockQuantity",
            "$stockQuantity",
          ],
        },
        price: {
          $cond: [
            { $eq: ["$type", "variable"] },
            "$variantWithLeastStock.price",
            "$price",
          ],
        },
        salePrice: {
          $cond: [
            { $eq: ["$type", "variable"] },
            "$variantWithLeastStock.salePrice",
            "$salePrice",
          ],
        },
      },
    },
    { $sort: { sold: -1 } },
    { $limit: limit },
    {
      $project: {
        images: 1,
        name: 1,
        slug: 1,
        discount: 1,
        likes: 1,
        type: 1,
        salePrice: 1,
        price: 1,
        averageRating: 1,
        stockQuantity: 1,
        vendor: 1,
        shop: 1,
        createdAt: 1,
      },
    },
  ]);
};

// Main unified home API
const getUnifiedHomeData = async (req, res) => {
  try {
    const todayISO = getTodayIST();
    const now = new Date();
    const sellerVendorIds = await getSellerVendorIds();
    const panditUserFilter =
      sellerVendorIds.length > 0
        ? { role: "vendor", status: "active", _id: { $nin: sellerVendorIds } }
        : { role: "vendor", status: "active" };

    const [
      bannersData,
      categoriesData,
      vendorsData,
      productReviewsData,
      serviceReviewsData,
      vendorReviewsData,
      vendorRatingAgg,
      vendorBookingAgg,
      bookingCount,
      completedBookingCount,
      totalOrdersCount,
      totalDevoteesCount,
      totalServicesCount,
      activeMasterServicesCount,
      totalProductsCount,
      prodRatingStats,
      svcRatingStats,
      vndRatingStats,
      upcomingFestivals,
      todayPanchangDoc,
      activeCoupons,
      activeLanguages,
      popularMasterServices,
      bestSellers,
      newArrivals,
      topRatedProducts,
      bookingCities,
    ] = await Promise.all([
      // 1. Banners and slides
      Settings.findOne().select("home").lean(),

      // 2. All active categories for homepage
      Category.find({ status: "active" })
        .select(["name", "cover", "slug", "status"])
        .sort({ name: 1 })
        .lean(),

      // 3. Active verified Pandits (ranked below, top 12 returned)
      User.find(panditUserFilter)
        .select(
          "firstName lastName email phone about services cover address city language gotra experience"
        )
        .populate({
          path: "services",
          select: "poojaType description duration price",
        })
        .lean(),

      // 4. Product Reviews/Testimonials (limited to 8)
      Review.aggregate([
        { $sort: { rating: -1, createdAt: -1 } },
        { $group: { _id: "$user", review: { $first: "$$ROOT" } } },
        { $replaceRoot: { newRoot: "$review" } },
        { $limit: 8 },
      ]).exec(),

      // 5. Service Reviews/Testimonials (limited to 8)
      ServiceReview.aggregate([
        { $sort: { rating: -1, createdAt: -1 } },
        { $group: { _id: "$user", review: { $first: "$$ROOT" } } },
        { $replaceRoot: { newRoot: "$review" } },
        { $limit: 8 },
      ]).exec(),

      // 6. Pandit Ji (vendor) Reviews/Testimonials (limited to 8)
      VendorReview.aggregate([
        { $sort: { rating: -1, createdAt: -1 } },
        { $group: { _id: "$customer", review: { $first: "$$ROOT" } } },
        { $replaceRoot: { newRoot: "$review" } },
        { $limit: 8 },
      ]).exec(),

      // 7. Per-vendor rating aggregates
      VendorReview.aggregate([
        {
          $group: {
            _id: "$vendor",
            avgRating: { $avg: "$rating" },
            count: { $sum: 1 },
          },
        },
      ]).exec(),

      // 8. Per-vendor completed puja counts
      Booking.aggregate([
        { $match: { status: "completed", vendor: { $ne: null } } },
        { $group: { _id: "$vendor", completedPujas: { $sum: 1 } } },
      ]).exec(),

      // 9. Live platform counts
      Booking.countDocuments({ status: { $ne: "payment_pending" } }),
      Booking.countDocuments({ status: "completed" }),
      Order.countDocuments(),
      User.countDocuments({ role: "user" }),
      Service.countDocuments(),
      MasterService.countDocuments({ status: "active" }),
      Product.countDocuments({ status: "published" }),

      // 10. Overall live review aggregates
      Review.aggregate([
        { $group: { _id: null, count: { $sum: 1 }, sum: { $sum: "$rating" } } },
      ]).exec(),
      ServiceReview.aggregate([
        { $group: { _id: null, count: { $sum: 1 }, sum: { $sum: "$rating" } } },
      ]).exec(),
      VendorReview.aggregate([
        { $group: { _id: null, count: { $sum: 1 }, sum: { $sum: "$rating" } } },
      ]).exec(),

      // 11. Next 6 upcoming festivals (IST date)
      Festival.find({ date: { $gte: todayISO }, status: { $ne: false } })
        .sort({ date: 1 })
        .limit(6)
        .select("_id name slug date day month year weekday category blurb image isFeatured")
        .lean(),

      // 12. Today's Panchang (or nearest upcoming cached date)
      Panchang.findOne({ date: todayISO })
        .select(
          "date city tithi nakshatra yoga karana sunrise sunset moonrise moonset rahuKalam abhijitMuhurat weekday monthPurnimanta ritu"
        )
        .lean(),

      // 13. Only currently valid, non-expired coupons
      CouponCode.find({
        expire: { $gte: now },
        $or: [
          { applyDate: { $exists: false } },
          { applyDate: null },
          { applyDate: { $lte: now } },
        ],
      })
        .sort({ expire: 1 })
        .limit(5)
        .select("_id name code discount type appliesTo expire description")
        .lean(),

      // 14. Active languages for booking filters
      Language.find({ status: "active" })
        .sort({ order: 1, name: 1 })
        .select("_id name label")
        .lean(),

      // 15. Active Master Services for quick booking search
      MasterService.find({ status: "active" })
        .sort({ views: -1, name: 1 })
        .limit(30)
        .select("_id name slug price originalPrice duration image")
        .lean(),

      // 16. Spiritual Store highlights (reusing existing aggregation)
      getProductsWithVariants({ status: "published" }, 8, { sold: -1, createdAt: -1 }),
      getProductsWithVariants({ status: "published" }, 8, { createdAt: -1 }),
      getProductsWithVariants({ status: "published" }, 8, { averageRating: -1, sold: -1, createdAt: -1 }),

      // 17. Cities seen in bookings for broader search selector coverage
      Booking.distinct("address.city"),
    ]);

    let panchangData = todayPanchangDoc;
    if (!panchangData) {
      panchangData = await Panchang.findOne({ date: { $gte: todayISO } })
        .sort({ date: 1 })
        .select(
          "date city tithi nakshatra yoga karana sunrise sunset moonrise moonset rahuKalam abhijitMuhurat weekday monthPurnimanta ritu"
        )
        .lean();
    }

    // Populate reviews with user data
    await Review.populate(productReviewsData, {
      path: "user",
      select: ["firstName", "lastName", "cover", "gender", "city", "country"],
    });
    await ServiceReview.populate(serviceReviewsData, [
      {
        path: "user",
        select: ["firstName", "lastName", "cover", "gender", "city", "country"],
      },
      {
        path: "service",
        select: ["poojaType"],
      },
    ]);
    await VendorReview.populate(vendorReviewsData, [
      {
        path: "customer",
        select: ["firstName", "lastName", "cover", "gender", "city", "country"],
      },
      {
        path: "vendor",
        select: ["firstName", "lastName"],
      },
    ]);

    // Use the puja name as the badge shown on the testimonial card, instead
    // of the raw service ObjectId.
    const formattedServiceReviewsData = serviceReviewsData.map((review) => ({
      ...(review.toObject ? review.toObject() : review),
      category: review.service?.poojaType || "Puja Booking",
    }));

    // VendorReview docs use `customer`/`image` instead of `user`/`cover` -
    // normalize to the same shape the testimonial card expects, and use the
    // Pandit's name as the badge.
    const formattedVendorReviewsData = vendorReviewsData.map((review) => {
      const plain = review.toObject ? review.toObject() : review;
      return {
        ...plain,
        user: plain.customer
          ? {
            firstName: plain.customer.firstName,
            lastName: plain.customer.lastName,
            gender: plain.customer.gender,
            city: plain.customer.city,
            country: plain.customer.country,
            cover: plain.customer.cover,
          }
          : undefined,
        category: plain.vendor
          ? `Pandit ${plain.vendor.firstName || ""} ${plain.vendor.lastName || ""}`.trim()
          : "Pandit Ji",
      };
    });

    // Merge product + service + pandit reviews together for the testimonials strip,
    // best rated / most recent first, capped at 8 total.
    const reviewsData = [...productReviewsData, ...formattedServiceReviewsData, ...formattedVendorReviewsData]
      .sort((a, b) => {
        if (b.rating !== a.rating) return b.rating - a.rating;
        return new Date(b.createdAt) - new Date(a.createdAt);
      })
      .slice(0, 8);

    // Lookup maps for vendor ratings and completed bookings
    const vendorRatingMap = new Map(
      vendorRatingAgg.map((entry) => [
        String(entry._id),
        {
          avgRating: Number((entry.avgRating || 0).toFixed(1)),
          count: entry.count || 0,
        },
      ])
    );
    const vendorBookingMap = new Map(
      vendorBookingAgg.map((entry) => [String(entry._id), entry.completedPujas || 0])
    );

    // Build normalized, deduplicated city list from active pandits + bookings
    const cityMap = new Map();
    const addCity = (raw) => {
      const normalized = normalizeCity(raw);
      if (!normalized) return;
      const key = normalized.toLowerCase();
      if (!cityMap.has(key)) cityMap.set(key, normalized);
    };
    vendorsData.forEach((vendor) => addCity(vendor.city));
    (bookingCities || []).forEach((city) => addCity(city));
    const cities = Array.from(cityMap.values()).sort((a, b) => a.localeCompare(b));

    // Format and rank active verified Pandits (top 12 returned)
    const formattedVendors = vendorsData
      .map((vendor) => {
        const id = vendor._id.toString();
        const ratingInfo = vendorRatingMap.get(id) || { avgRating: 0, count: 0 };
        const completedPujas = vendorBookingMap.get(id) || 0;
        const serviceList = Array.isArray(vendor.services)
          ? vendor.services.map((service) => ({
            id: service._id.toString(),
            poojaType: service.poojaType,
            description: service.description,
            duration: service.duration,
            price: service.price,
          }))
          : [];
        const numericPrices = serviceList
          .map((service) => Number(service.price))
          .filter((price) => Number.isFinite(price) && price > 0);
        const minPrice = numericPrices.length > 0 ? Math.min(...numericPrices) : null;

        return {
          id,
          firstName: vendor.firstName,
          lastName: vendor.lastName,
          email: vendor.email,
          phone: vendor.phone,
          about: vendor.about ?? null,
          services: serviceList,
          image: vendor.cover ?? null,
          address: vendor.address ?? null,
          language: vendor.language ?? null,
          gotra: vendor.gotra ?? null,
          experience: vendor.experience ?? null,
          city: vendor.city ?? null,
          rating: ratingInfo.avgRating,
          reviewCount: ratingInfo.count,
          completedPujas,
          minPrice,
          isVerified: true,
        };
      })
      .sort((a, b) => {
        const aHasImg = a.image?.url ? 1 : 0;
        const bHasImg = b.image?.url ? 1 : 0;
        if (bHasImg !== aHasImg) return bHasImg - aHasImg;
        if (b.completedPujas !== a.completedPujas) return b.completedPujas - a.completedPujas;
        if (b.rating !== a.rating) return b.rating - a.rating;
        if (b.services.length !== a.services.length) return b.services.length - a.services.length;
        return (Number(b.experience) || 0) - (Number(a.experience) || 0);
      })
      .slice(0, 12);

    // Aggregate platform review metrics across all review collections
    const totalReviews =
      (prodRatingStats[0]?.count || 0) +
      (svcRatingStats[0]?.count || 0) +
      (vndRatingStats[0]?.count || 0);
    const totalRatingSum =
      (prodRatingStats[0]?.sum || 0) +
      (svcRatingStats[0]?.sum || 0) +
      (vndRatingStats[0]?.sum || 0);
    const avgRating =
      totalReviews > 0 ? Number((totalRatingSum / totalReviews).toFixed(1)) : 0;

    // Get products for each category and nest them inside
    const categoriesWithProducts = await Promise.all(
      categoriesData.map(async (category) => {
        const products = await getCategoryProducts(category._id, 8);
        return {
          _id: category._id.toString(),
          name: category.name,
          cover: category.cover,
          slug: category.slug,
          status: category.status,
          products: products || [],
        };
      })
    );

    const unifiedData = {
      banners: {
        slides: bannersData?.home?.slides || [],
        banner1: bannersData?.home?.banner1 || {},
        banner2: bannersData?.home?.banner2 || {},
        banner3: bannersData?.home?.banner3 || {},
      },
      categories: categoriesWithProducts || [],
      featuredProducts: [], // Legacy support
      bestSellingProducts: bestSellers || [],
      topRatedProducts: topRatedProducts || [],
      vendors: formattedVendors || [],
      reviews: reviewsData || [],
      collectionsWithProducts: [], // Legacy support
      stats: {
        totalBookings: bookingCount,
        completedBookings: completedBookingCount,
        totalOrders: totalOrdersCount,
        verifiedPandits: vendorsData.length,
        totalServices: totalServicesCount,
        masterServices: activeMasterServicesCount,
        totalProducts: totalProductsCount,
        totalDevotees: totalDevoteesCount,
        citiesCovered: cities.length,
        avgRating,
        totalReviews,
      },
      upcomingFestivals: upcomingFestivals || [],
      todayPanchang: panchangData || null,
      activeCoupons: activeCoupons || [],
      quickMeta: {
        cities: cities.slice(0, 30),
        languages: activeLanguages.map((lang) => lang.label || titleCase(lang.name)),
        services: popularMasterServices.map((svc) => ({
          id: svc._id.toString(),
          name: svc.name,
          slug: svc.slug,
          price: svc.price,
          originalPrice: svc.originalPrice || 0,
          duration: svc.duration,
          image: svc.image?.url || "",
        })),
      },
      storeHighlights: {
        bestSellers: bestSellers || [],
        newArrivals: newArrivals || [],
        topRated: topRatedProducts || [],
      },
    };

    res.status(200).json({
      success: true,
      data: unifiedData,
    });
  } catch (error) {
    console.error("Error in unified home controller:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch unified home data",
      error: error.message,
    });
  }
};

// GET /api/reviews-all?page=1&limit=9
// Powers the "View All Reviews" popup on the homepage testimonials section.
// Unlike the unified-home reviews (capped at 8, one per user), this returns
// every product/service/pandit review, newest & best rated first, paginated.
const getAllReviewsMerged = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.max(parseInt(req.query.limit, 10) || 9, 1);

    const [productReviewsData, serviceReviewsData, vendorReviewsData] = await Promise.all([
      Review.find({}).sort({ rating: -1, createdAt: -1 }).populate({
        path: "user",
        select: ["firstName", "lastName", "cover", "gender", "city", "country"],
      }),
      ServiceReview.find({}).sort({ rating: -1, createdAt: -1 }).populate([
        { path: "user", select: ["firstName", "lastName", "cover", "gender", "city", "country"] },
        { path: "service", select: ["poojaType"] },
      ]),
      VendorReview.find({}).sort({ rating: -1, createdAt: -1 }).populate([
        { path: "customer", select: ["firstName", "lastName", "cover", "gender", "city", "country"] },
        { path: "vendor", select: ["firstName", "lastName"] },
      ]),
    ]);

    // Same badge-normalisation used on the homepage strip, so cards look
    // identical in both places.
    const formattedServiceReviewsData = serviceReviewsData.map((review) => ({
      ...(review.toObject ? review.toObject() : review),
      category: review.service?.poojaType || "Puja Booking",
    }));

    const formattedVendorReviewsData = vendorReviewsData.map((review) => {
      const plain = review.toObject ? review.toObject() : review;
      return {
        ...plain,
        user: plain.customer
          ? {
            firstName: plain.customer.firstName,
            lastName: plain.customer.lastName,
            gender: plain.customer.gender,
            city: plain.customer.city,
            country: plain.customer.country,
            cover: plain.customer.cover,
          }
          : undefined,
        category: plain.vendor
          ? `Pandit ${plain.vendor.firstName || ""} ${plain.vendor.lastName || ""}`.trim()
          : "Pandit Ji",
      };
    });

    const allReviews = [
      ...productReviewsData.map((r) => (r.toObject ? r.toObject() : r)),
      ...formattedServiceReviewsData,
      ...formattedVendorReviewsData,
    ].sort((a, b) => {
      if (b.rating !== a.rating) return b.rating - a.rating;
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    const total = allReviews.length;
    const totalPages = Math.max(Math.ceil(total / limit), 1);
    const start = (page - 1) * limit;
    const paginatedReviews = allReviews.slice(start, start + limit);

    return res.status(200).json({
      success: true,
      data: {
        reviews: paginatedReviews,
        total,
        page,
        limit,
        totalPages,
      },
    });
  } catch (error) {
    console.error("Error in getAllReviewsMerged controller:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch reviews",
      error: error.message,
    });
  }
};

module.exports = {
  getUnifiedHomeData,
  getAllReviewsMerged,
};