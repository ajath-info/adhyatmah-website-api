import http from './http';
import { getToken } from './http';
import axios from 'axios';
export const signUp = async (payload) => {
  const { data } = await http.post(`/auth/sign-up`, payload);
  return data;
};
export const verifyOTP = async (payload) => {
  const { data } = await http.post(`/auth/verify-otp`, payload);
  return data;
};
export const resendOTP = async (payload) => {
  const { data } = await http.post(`/auth/resend-otp`, payload);
  return data;
};

export const signIn = async (payload) => {
  const { data } = await http.post(`/auth/sign-in`, payload);
  return data;
};

export const forgetPassword = async (payload) => {
  const { data } = await http.post('/auth/forget-password', payload);
  return data;
};

export const resetPassword = async ({ newPassword, token }) => {
  const { data } = await http.post('/auth/reset-password', {
    newPassword: newPassword,
    token: token
  });
  return data;
};

export const adminDashboardAnalytics = async () => {
  const { data } = await http.get(`/admin/dashboard-analytics`);
  return data;
};
const buildQs = (params = {}) => {
  const sp = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '' && v !== 'all') sp.set(k, String(v));
  });
  const q = sp.toString();
  return q ? `?${q}` : '';
};
export const adminAnalyticsMeta = async (refresh) => {
  const { data } = await http.get(`/admin/analytics/meta${refresh ? '?refresh=1' : ''}`);
  return data;
};
export const adminAnalyticsSection = async (section, params = {}) => {
  const { data } = await http.get(`/admin/analytics/${section}${buildQs(params)}`);
  return data;
};
export const adminAnalyticsTable = async (type, params = {}) => {
  const { data } = await http.get(`/admin/analytics/table/${type}${buildQs(params)}`);
  return data;
};
export const getNotifications = async (page) => {
  const { data } = await http.get(`/admin/notifications?limit=${page}`, {});
  return data;
};

export const getBrandsByAdmin = async (page, search) => {
  const { data } = await http.get(`/admin/brands?search=${search}&page=${page}`);
  return data;
};
export const getBrandByAdmin = async (id) => {
  const { data } = await http.get(`/admin/brands/${id}`);
  return data;
};
export const getAllBrandsByAdmin = async () => {
  const { data } = await http.get(`/admin/all-brands`);
  return data;
};
export const addBrandByAdmin = async (payload) => {
  const { data } = await http.post(`/admin/brands`, payload);
  return data;
};
export const updateBrandByAdmin = async ({ currentSlug, ...payload }) => {
  const { data } = await http.put(`/admin/brands/${currentSlug}`, payload);
  return data;
};
export const deleteBrandByAdmin = async (slug) => {
  const { data } = await http.delete(`/admin/brands/${slug}`);
  return data;
};

export const getCategoriesByAdmin = async (page, search) => {
  const { data } = await http.get(`/admin/categories?search=${search}&page=${page}`);
  return data;
};
export const getCategoryByAdmin = async (slug) => {
  const { data } = await http.get(`/admin/categories/${slug}`);
  return data;
};
export const deleteCategoryByAdmin = async (slug) => {
  const { data } = await http.delete(`/admin/categories/${slug}`);
  return data;
};
export const addCategoryByAdmin = async (payload) => {
  const { data } = await http.post(`/admin/categories`, payload);
  return data;
};
export const updateCategoryByAdmin = async ({ currentSlug, ...payload }) => {
  const { data } = await http.put(`/admin/categories/${currentSlug}`, payload);
  return data;
};
export const getAllCategoriesByAdmin = async () => {
  const { data } = await http.get(`/admin/all-categories`);
  return data;
};
// sub categories
export const getSubCategoryByAdmin = async (slug) => {
  const { data } = await http.get(`/admin/sub-categories/${slug}`);
  return data;
};
export const getSubCategoriesByAdmin = async (params) => {
  const { data } = await http.get(`/admin/sub-categories?${params}`);
  return data;
};
export const deleteSubCategoryByAdmin = async (slug) => {
  const { data } = await http.delete(`/admin/sub-categories/${slug}`);
  return data;
};
export const addSubCategoryByAdmin = async (payload) => {
  const { data } = await http.post(`/admin/sub-categories`, payload);
  return data;
};
export const updateSubCategoryByAdmin = async ({ currentSlug, ...payload }) => {
  const { data } = await http.put(`/admin/sub-categories/${currentSlug}`, payload);
  return data;
};
// child categories

export const getChildCategoryByAdmin = async (slug) => {
  const { data } = await http.get(`/admin/child-categories/${slug}`);
  return data;
};
export const getChildCategoriesByAdmin = async (params) => {
  const { data } = await http.get(`/admin/child-categories?${params}`);
  return data;
};
export const deleteChildCategoryByAdmin = async (slug) => {
  const { data } = await http.delete(`/admin/child-categories/${slug}`);
  return data;
};
export const addChildCategoryByAdmin = async (payload) => {
  const { data } = await http.post(`/admin/child-categories`, payload);
  return data;
};
export const updateChildCategoryByAdmin = async ({ currentSlug, ...payload }) => {
  const { data } = await http.put(`/admin/child-categories/${currentSlug}`, payload);
  return data;
};
export const getProductsByAdmin = async (params) => {
  const { data: response } = await http.get(`/admin/products?${params}`);
  return response;
};
export const createProductByAdmin = async (payload) => {
  const { data: response } = await http.post(`/admin/products`, payload);
  return response;
};
export const updateProductByAdmin = async ({ currentSlug, ...payload }) => {
  const { data: response } = await http.put(`/admin/products/${currentSlug}`, payload);
  return response;
};

export const deleteProductByAdmin = async (slug) => {
  const { data: response } = await http.delete(`/admin/products/${slug}`);
  return response;
};

export const changeProductStatusByAdmin = async ({ slug, status }) => {
  const { data } = await http.patch(`/admin/products/${slug}/status`, { status });
  return data;
};

export const getOrdersByAdmin = async (payload) => {
  const { data } = await http.get(`/admin/orders?${payload}`);
  return data;
};
export const getOrderByAdmin = async (id) => {
  const { data } = await http.get(`/admin/orders/${id}`);
  return data;
};

const filterOrdersByCustomer = (orders, userId) =>
  orders.filter((order) => {
    const refId = order?.user?._id || order?.user?.id;
    return refId && String(refId) === String(userId);
  });

export const getAdminUserOrders = async (userId) => {
  try {
    const { data: response } = await http.get(`/admin/orders/by-customer/${userId}`);

    if (response?.success !== false) {
      return {
        success: true,
        data: Array.isArray(response?.data) ? response.data : []
      };
    }
  } catch (error) {
    // Fall back to the admin orders feed used on /admin/orders.
  }

  const allOrdersResponse = await getOrdersByAdmin('');
  const allOrders = allOrdersResponse?.data || [];

  return {
    success: true,
    data: filterOrdersByCustomer(allOrders, userId)
  };
};
export const deleteOrderByAdmin = async (id) => {
  const { data } = await http.delete(`/admin/orders/${id}`);
  return data;
};
export const deleteBooking = async (id) => {
  const { data } = await http.delete(`/admin/bookings/${id}`);
  return data;
};

export const updateBookingByAdmin = async ({ id, ...payload }) => {
  const { data } = await http.put(`/admin/bookings/${id}`, payload);
  return data;
};

export const getActivePanditsByAdmin = async () => {
  const { data } = await http.get(`/admin/bookings/pandits/active`);
  return data;
};

export const getCustomerBookingsByAdmin = async (customerId) => {
  const { data } = await http.get(`/admin/bookings/by-customer/${customerId}`);
  return data;
};

const filterBookingsByOwner = (bookings, userId, ownerField) =>
  bookings.filter((booking) => {
    const ref = booking?.[ownerField];
    const refId = ref?._id || ref?.id || ref;
    return refId && String(refId) === String(userId);
  });

export const getAdminUserBookings = async (userId, asVendor = false) => {
  try {
    const url = asVendor
      ? `/admin/bookings/by-vendor/${userId}`
      : `/admin/bookings/by-customer/${userId}`;
    const { data: response } = await http.get(url);

    if (response?.success !== false) {
      return {
        success: true,
        data: Array.isArray(response?.data) ? response.data : []
      };
    }
  } catch (error) {
    // Fall back to the admin bookings feed used on /admin/bookings.
  }

  const allBookingsResponse = await getUserBookings('all');
  const allBookings = allBookingsResponse?.payload?.bookings || [];

  return {
    success: true,
    data: filterBookingsByOwner(allBookings, userId, asVendor ? 'vendor' : 'customer')
  };
};
export const updateOrderStatus = async ({ id, ...payload }) => {
  const { data } = await http.put(`/admin/orders/${id}`, payload);
  return data;
};
export const createCourierInfo = async (payload) => {
  const { data } = await http.post(`/vendor/courier-info`, payload);
  return data;
};
export const updateCourierInfo = async ({ _id, ...payload }) => {
  const { data } = await http.put(`/vendor/courier-info/${_id}`, payload);

  return data;
};
export const updateOrderStatusByVendor = async ({ _id, ...payload }) => {
  const { data } = await http.put(`/vendor/orders/${_id}`, payload);
  return data;
};
export const getUserByAdminsByAdmin = async (page, search, role) => {
  const { data: response } = await http.get(`/admin/users?search=${search}&page=${page}&role=${role}`);
  return response;
};
export const getUserByAdmin = async (id) => {
  const { data: response } = await http.get(`/admin/users/${id}`);
  return response;
};
export const updateUserRoleByAdmin = async (id) => {
  const { data: response } = await http.post(`/admin/users/role/${id}`);
  return response;
};
export const updateUserStatusByAdmin = async (id) => {
  const { data: response } = await http.post(`/admin/users/status/${id}`);
  return response;
};
export const updateUserDetailsByAdmin = async ({ id, ...payload }) => {
  const { data: response } = await http.put(`/admin/users/${id}`, payload);
  return response;
};
export const addUserAddressByAdmin = async ({ userId, ...payload }) => {
  const { data: response } = await http.post(`/admin/users/${userId}/addresses`, payload);
  return response;
};
export const updateUserAddressByAdmin = async ({ userId, addressId, ...payload }) => {
  const { data: response } = await http.put(`/admin/users/${userId}/addresses/${addressId}`, payload);
  return response;
};
export const deleteUserAddressByAdmin = async ({ userId, addressId }) => {
  const { data: response } = await http.delete(`/admin/users/${userId}/addresses/${addressId}`);
  return response;
};

export const getCouponCodesByAdmin = async (page, search, appliesTo = '') => {
  const { data: response } = await http.get(
    `/admin/coupon-codes?search=${search}&page=${page}${appliesTo ? `&appliesTo=${appliesTo}` : ''}`
  );
  return response;
};

export const getCouponCodeByAdmin = async (id) => {
  const { data: response } = await http.get(`/admin/coupon-codes/${id}`);
  return response;
};

export const addCouponCodeByAdmin = async (payload) => {
  const { data: response } = await http.post(`/admin/coupon-codes`, payload);
  return response;
};
export const updateCouponCodeByAdmin = async ({ currentId, ...others }) => {
  const { data: response } = await http.put(`/admin/coupon-codes/${currentId}`, others);
  return response;
};
export const deleteCouponCodeByAdmin = async (id) => {
  const { data: response } = await http.delete(`/admin/coupon-codes/${id}`);
  return response;
};

export const getNewsletter = async (page) => {
  const { data } = await http.get(`/admin/newsletter?page=${page}`);
  return data;
};
export const getShopDetailsByAdmin = async (slug) => {
  const { data } = await http.get(`/admin/shops/${slug}`);
  return data;
};
export const addAdminShopByAdmin = async (payload) => {
  const { data } = await http.post(`/admin/shops`, payload);
  return data;
};
export const updateShopByAdmin = async ({ currentSlug, ...payload }) => {
  const { data } = await http.put(`/admin/shops/${currentSlug}`, payload);
  return data;
};
export const deleteShop = async (slug) => {
  const { data: response } = await http.delete(`/admin/shops/${slug}`);
  return response;
};
export const getLowStockProductsByAdmin = async (page) => {
  const { data: response } = await http.get(`/admin/low-stock-products?page=${page}`);
  return response;
};
export const getShopsByAdmin = async (page, search, shopType, status) => {
  const shopTypeParam = shopType ? `&shopType=${shopType}` : '';
  const statusParam = status ? `&status=${status}` : '';
  const { data: response } = await http.get(`/admin/shops?search=${search}&page=${page}${shopTypeParam}${statusParam}`);
  return response;
};
// Used by the new admin "Shops" (Product Sellers) page to Activate a
// pending seller shop. Reuses the existing shop status endpoint/system —
// same one the Pandit approval flow is built on.
export const updateShopStatusByAdmin = async ({ slug, status }) => {
  const { data } = await http.put(`/admin/shops/status/${slug}`, { status });
  return data;
};
export const getShopIncomeByAdmin = async (slug, page) => {
  const { data } = await http.get(`/admin/shops/${slug}/income?page=${page || 1}`);

  return data;
};
export const getIncomeDetailsByAdmin = async (pid, page) => {
  const { data } = await http.get(`/admin/payments/${pid}?page=${page || 1}`);
  return data;
};
export const editPaymentByAdmin = async ({ pid, ...payload }) => {
  const { data } = await http.put(`/admin/payments/${pid}`, { ...payload });
  return data;
};
export const createPaymentByAdmin = async ({ ...payload }) => {
  const { data } = await http.post(`/admin/payments`, { ...payload });
  return data;
};
export const getPayoutsByAdmin = async (params) => {
  const { data } = await http.get(`/admin/payouts?${params}`);
  return data;
};
export const getAllShopsByAdmin = async () => {
  const { data } = await http.get(`/admin/all-shops`);
  return data;
};
export const getCurrenciesByAdmin = async (page, search) => {
  const { data } = await http.get(`/admin/currencies?page=${page || 1}&search=${search || ''}`);
  return data;
};
export const addCurrencyByAdmin = async (payload) => {
  const { data } = await http.post(`/admin/currencies`, payload);
  return data;
};
export const deleteCurrencyByAdmin = async (id) => {
  const { data } = await http.delete(`/admin/currencies/${id}`);
  return data;
};
export const updateCurrencyByAdmin = async ({ _id, ...others }) => {
  const { data } = await http.put(`/admin/currencies/${_id}`, others);
  return data;
};
export const getCurrencyByAdmin = async (cid) => {
  const { data } = await http.get(`/admin/currencies/${cid}`);
  return data;
};

export const getLanguagesByAdmin = async (page, search) => {
  const { data } = await http.get(`/admin/languages?page=${page || 1}&search=${search || ''}`);
  return data;
};
export const addLanguageByAdmin = async (payload) => {
  const { data } = await http.post(`/admin/languages`, payload);
  return data;
};
export const deleteLanguageByAdmin = async (id) => {
  const { data } = await http.delete(`/admin/languages/${id}`);
  return data;
};
export const updateLanguageByAdmin = async ({ _id, ...others }) => {
  const { data } = await http.put(`/admin/languages/${_id}`, others);
  return data;
};
export const getLanguageByAdmin = async (lid) => {
  const { data } = await http.get(`/admin/languages/${lid}`);
  return data;
};

export const getVendorProductBySlug = async (slug) => {
  const { data } = await http.get(`/vendor/products/${slug}`);
  return data;
};
export const getVendorShop = async () => {
  const { data } = await http.get(`/vendor/shop`);
  return data;
};
export const vendorDashboardAnalytics = async () => {
  const { data } = await http.get(`/vendor/dashboard-analytics`);
  return data;
};
export const getVendorServices = async (page) => {
  const { data: response } = await http.get(`/vendor/services?page=${page}`);
  return response;
};

export const getProductsByVendor = async (params) => {
  const { data: response } = await http.get(`/vendor/products?${params}`);
  return response;
};

export const deleteVendorProduct = async (slug) => {
  const { data: response } = await http.delete(`/vendor/products/${slug}`);
  return response;
};
export const createVendorProduct = async (payload) => {
  const { data: response } = await http.post(`/vendor/products`, payload);
  return response;
};
export const updateVendorProduct = async ({ currentSlug, ...payload }) => {
  const { data: response } = await http.put(`/vendor/products/${currentSlug}`, payload);
  return response;
};

// Vendor Services API
export const getServicesByVendor = async (params) => {
  const { data: response } = await http.get(`/vendor/services?${params}`);
  return response;
};

export const getServiceByVendor = async (id) => {
  const { data: response } = await http.get(`/vendor/services/${id}`);
  return response;
};

export const createServiceByVendor = async (payload) => {
  const { data: response } = await http.post(`/vendor/services`, payload);
  return response;
};

export const updateServiceByVendor = async ({ id, ...payload }) => {
  const { data: response } = await http.put(`/vendor/services/${id}`, payload);
  return response;
};

export const deleteServiceByVendor = async (id) => {
  const { data: response } = await http.delete(`/vendor/services/${id}`);
  return response;
};

// Admin Services API
export const getServicesByAdmin = async (params) => {
  const { data: response } = await http.get(`/admin/services?${params}`);
  return response;
};

export const getServiceByAdmin = async (id) => {
  const { data: response } = await http.get(`/admin/services/${id}`);
  return response;
};

export const createServiceByAdmin = async (payload) => {
  const { data: response } = await http.post(`/admin/services`, payload);
  return response;
};

export const updateServiceByAdmin = async ({ id, ...payload }) => {
  const { data: response } = await http.put(`/admin/services/${id}`, payload);
  return response;
};

export const deleteServiceByAdmin = async (id) => {
  const { data: response } = await http.delete(`/admin/services/${id}`);
  return response;
};

export const getVendorsByAdmin = async () => {
  const { data: response } = await http.get(`/admin/users?role=vendor&limit=1000`);
  return response;
};

// Admin Master Services API
export const getMasterServicesByAdmin = async (params) => {
  const { data: response } = await http.get(`/admin/master-services?${params}`);
  return response;
};

export const getMasterServiceByAdmin = async (slug) => {
  const { data: response } = await http.get(`/admin/master-services/${slug}`);
  return response;
};

export const createMasterServiceByAdmin = async (payload) => {
  const { data: response } = await http.post(`/admin/master-services`, payload);
  return response;
};

export const updateMasterServiceByAdmin = async ({ slug, ...payload }) => {
  const { data: response } = await http.put(`/admin/master-services/${slug}`, payload);
  return response;
};

export const deleteMasterServiceByAdmin = async (slug) => {
  const { data: response } = await http.delete(`/admin/master-services/${slug}`);
  return response;
};

export const toggleMasterServiceStatusByAdmin = async (slug) => {
  const { data: response } = await http.patch(`/admin/master-services/${slug}/toggle-status`);
  return response;
};

// Vendor Bookings API
export const getBookingsByVendor = async (params) => {
  const { data: response } = await http.get(`/vendor/bookings?${params}`);
  return response;
};

// Admin Bookings API
export const getAdminBookings = async (params) => {
  const { data: response } = await http.get(`/admin/bookings`, { params });
  return response;
};

// Vendor Booking History API (working endpoint)

// export const getBookingHistory = async () => {
//   const { data: response } = await http.get(`/bookingHistory`);
//   return response;
// };

export const getBookingByVendor = async (id) => {
  const { data: response } = await http.get(`/vendor/bookings/${id}`);
  return response;
};

export const updateBookingStatusByVendor = async ({ id, status }) => {
  const { data: response } = await http.put(`/vendor/bookings/${id}/status`, { status });
  return response;
};

export const getBookingStatsByVendor = async () => {
  const { data: response } = await http.get(`/vendor/bookings-stats`);
  return response;
};

export const getOrdersByVendor = async (payload) => {
  const { data } = await http.get(`/vendor/orders?${payload}`);
  return data;
};
export const getOrderByVendor = async (id) => {
  const { data } = await http.get(`/vendor/orders/${id}`);
  return data;
};
export const addShopByVendor = async (payload) => {
  const { data } = await http.post(`/vendor/shops`, payload);
  return data;
};
export const updateShopByVendor = async ({ currentSlug, ...payload }) => {
  const { data } = await http.put(`/vendor/shops/${currentSlug}`, payload);
  return data;
};
export const getShopDetailsByVendor = async () => {
  const { data } = await http.get(`/vendor/shop/stats`);
  return data;
};
export const getIncomeByVendor = async (slug, page) => {
  const { data } = await http.get(`/vendor/shops/income?page=${page || 1}`);
  return data;
};

export const getProducts = async (query = '') => {
  const { data } = await http.get(`/products${query}`);
  return data;
};
export const getProductDetails = async (pid) => {
  const { data } = await http.get(`/products/${pid}`);
  return data;
};

export const getProductSlugs = async () => {
  const { data } = await http.get(`/products-slugs`);
  return data;
};

export const getAllProducts = async () => {
  const { data } = await http.get(`/products/all`);
  return data;
};
export const getAllFilters = async () => {
  const { data } = await http.get(`/products/filters`);
  return data;
};

export const getNewProducts = async () => {
  const { data } = await http.get(`/products/new`);
  return data;
};
export const getFiltersByShop = async (shop) => {
  const { data } = await http.get(`/filters/${shop}`);
  return data;
};

export const getNewArrivels = async () => {
  const { data } = await http.get('/new-arrivals');
  return data;
};
export const getRelatedProducts = async (pid) => {
  const { data } = await http.get(`/related-products/${pid}`);
  return data;
};
export const getProductBySlug = async (slug) => {
  const { data } = await http.get(`/products/${slug}`);
  return data;
};

export const getProductReviews = async (pid) => {
  const { data } = await http.get(`/reviews/${pid}`);
  return data;
};
export const addReview = async (payload) => {
  const { data } = await http.post(`/reviews`, payload);
  return data;
};
export const addProductReview = async (payload) => {
  const { data } = await http.post(`/products/reviews`, payload);
  return data;
};

export const getServiceReviews = async (sid) => {
  const { data } = await http.get(`/service-reviews/${sid}`);
  return data;
};
export const addServiceReview = async (payload) => {
  const { data } = await http.post(`/services/reviews`, payload);
  return data;
};

export const getVendorReviewsList = async (vendorId) => {
  const { data } = await http.get(`/reviews?vendorId=${vendorId}&limit=50`);
  return data;
};
export const addVendorReview = async (payload) => {
  const { data } = await http.post(`/reviews`, payload);
  return data;
};

export const getAllReviews = async (query = '') => {
  const { data } = await http.get(`/reviews-all${query}`);
  return data;
};

export const getUserInvoice = async (page) => {
  const { data: response } = await http.get(`/users/invoice${page}`);
  return response;
};

export const updateProfile = async ({ ...payload }) => {
  const { data } = await http.put(`/users/profile`, payload);
  return data;
};
export const changePassword = async ({ ...payload }) => {
  const { data } = await http.put(`/users/change-password`, payload);
  return data;
};

export const getAddress = async (payload) => {
  const { data } = await http.get(`/users/addresses?id=${payload}`);
  return data;
};
export const updateAddress = async ({ _id, ...payload }) => {
  const { data } = await http.put(`/users/addresses/${_id}`, payload);
  return data;
};
export const createAddress = async ({ ...payload }) => {
  const { data } = await http.post(`/users/addresses/`, payload);
  return data;
};
export const deleteAddress = async ({ _id }) => {
  const { data } = await http.delete(`/users/addresses/${_id}`);
  return data;
};
export const search = async (payload) => {
  const { data } = await http.post(`/search`, payload);
  return data;
};
export const getSearchFilters = async () => {
  const { data } = await http.get(`/search-filters`);
  return data;
};
export const getInvoices = async () => {
  const { data } = await http.get(`/users/invoice`);
  return data;
};
export const placeOrder = async (payload) => {
  const { data } = await http.post(`/orders`, payload);
  return data;
};
export const getLayout = async () => {
  const { data } = await http.get(`/layout`);
  return data;
};
export const singleDeleteFile = async (id) => {
  const { data } = await http.delete(`/delete-file/${encodeURIComponent(id)}`);
  return data;
};

export const sendNewsletter = async (payload) => {
  const { data } = await http.post(`/newsletter`, payload);
  return data;
};

export const getWishlist = async () => {
  const { data } = await http.get(`/wishlist`);
  return data;
};
export const updateWishlist = async (pid) => {
  const { data } = await http.post(`/wishlist`, { pid });
  return data;
};
// Keeps the server-side cart (user.cart) in sync with the website cart so the
// same logged-in user also sees their cart on the app. These calls are best
// effort and don't affect the website's own cart UI/flow.
export const syncAddToCart = async (variantId, quantity) => {
  const accessToken = getToken();
  if (!accessToken) return;
  const { data } = await http.post(`/createCart`, { accessToken, variantId, quantity });
  return data;
};
export const syncUpdateCart = async (variantId, quantity) => {
  const accessToken = getToken();
  if (!accessToken) return;
  const { data } = await http.post(`/updateCart`, { accessToken, variantId, quantity });
  return data;
};
export const syncRemoveCart = async (variantId) => {
  const accessToken = getToken();
  if (!accessToken) return;
  const { data } = await http.post(`/removeCart`, { accessToken, variantId });
  return data;
};

// Fetches the user's real cart from the DB, so cart changes made on the app
// (add or remove) also reflect on the website for the same logged-in user.
export const getSyncedCart = async () => {
  const { data } = await http.get(`/cart-sync`);
  return data;
};

export const getCompareProducts = async (products) => {
  const { data } = await http.post(`/compare/products`, { products });
  return data;
};

export const getProfile = async () => {
  const { data } = await http.get(`/users/profile`);
  return data;
};

export const getAllCategories = async () => {
  const { data } = await http.get(`/all-categories`);
  return data;
};

export const getHomeShops = async () => {
  const { data } = await http.get(`/shops?limit=5`);
  return data;
};
export const getBrands = async (page) => {
  const { data } = await http.get(`/brands?page=${page || 1}`);
  return data;
};
// `module` restricts the coupon to a checkout module: 'product' | 'service' | 'pandit'.
// Kept optional (defaults to no restriction) to stay backward compatible with any
// existing caller that doesn't pass it.
export const applyCouponCode = async (code, module = '') => {
  const { data: response } = await http.get(
    `/coupon-codes/${code}${module ? `?module=${module}` : ''}`
  );
  return response;
};
// Lists coupons that are currently active (started + not expired) and valid
// for the given checkout module, so a checkout screen can show the user
// which coupons they can apply.
export const getActiveCouponCodes = async (module) => {
  const { data: response } = await http.get(`/coupon-codes/active/${module}`);
  return response;
};

export const paymentIntents = async (amount, currency) => {
  const { data } = await http.post(`/payment-intents`, {
    amount,
    currency
  });
  return data;
};

export const createRazorpayOrder = async (amount, currency) => {
  const { data } = await http.post(`/razorpay-orders`, {
    amount,
    currency
  });
  return data;
};

export const createRazorpayBookingPayment = async (bookingData) => {
  const { data } = await http.post(`/razorpay-payment-routes/createBookingPayment`, bookingData);
  return data;
};

export const verifyBookingPayment = async (paymentData) => {
  const { data } = await http.post(`/verifyBookingPayment`, paymentData);
  return data;
};

export const createBookingPayment = async (bookingData) => {
  const { data } = await http.post(`/createBookingPayment`, bookingData);
  return data;
};

export const getRazorpayBookingPaymentStatus = async (bookingId) => {
  const { data } = await http.get(`/razorpay-payment-routes/getBookingPaymentStatus?bookingId=${bookingId}`);
  return data;
};

// Booking and Vendor APIs
export const getAllPandit = async (mode) => {
  const { data } = await http.get(`/getAllPandit${mode ? `?mode=${mode}` : ''}`);
  return data;
};

// Used by the global search bar to look up Pandit Ji by name.
// Reuses the existing /getAllPandit endpoint's `name` query param
// (already supported server-side) - no backend change needed.
export const searchPanditsByName = async (name) => {
  const { data } = await http.get(`/getAllPandit?name=${encodeURIComponent(name)}`);
  return data;
};

export const getPanditProfile = async (vendorId) => {
  const { data } = await http.get(`/panditProfile?vendorId=${vendorId}`);
  return data;
};

export const getPanditServices = async (vendorId) => {
  const { data } = await http.get(`/panditServices?vendorId=${vendorId}`);
  return data;
};

export const getHomepagePoojaServicesKit = async (serviceId) => {
  const { data } = await http.get(`/getHomepagePoojaServicesKit?serviceId=${serviceId}`);
  return data;
};

export const getHomepagePoojaServicesAll = async (params = 'page=1&limit=100') => {
  const { data } = await http.get(`/getHomepagePoojaServicesAll?${params}`);
  return data;
};

export const getStateList = async (country = 'India') => {
  const { data } = await http.get(`/stateList?country=${encodeURIComponent(country)}`);
  return data;
};

export const getCityList = async (state) => {
  const { data } = await http.get(`/cityList?state=${encodeURIComponent(state)}`);
  return data;
};

export const getAllLanguages = async () => {
  const { data } = await http.get('/getAllLanguages');
  return data;
};

export const createBooking = async (bookingData) => {
  const { data } = await http.post(`/createBooking`, bookingData);
  return data;
};

// User Bookings

// export const getUserBookings = async () => {
//   // Backend route responds with payload { ongoing:[], pending:[], upcoming:[], previous:[] }
//   const { data } = await http.get(`/getBookings`);
//   return data;
// };

export const getUserBookings = async (type) => {
  const { data } = await http.get(`/getBookings${type ? `?type=${type}` : ''}`);
  return data;
};

export const getBookingById = async (bookingId) => {
  const { data } = await http.get(`/booking?bookingId=${bookingId}`);
  if (data?.status !== 1 || !data?.payload?.booking) {
    throw new Error(data?.message || 'Failed to fetch booking details');
  }
  return data.payload.booking;
};

export const updateBookingStatus = async ({ bookingId, status }) => {
  const { data } = await http.post(`/updateBookingStatus`, { bookingId, status });
  return data;
};

export const retryZoomMeeting = async (bookingId) => {
  const { data } = await http.post('/retryZoomMeeting', { bookingId });
  return data;
};

export const addShopByUser = async (payload) => {
  const { data } = await http.post(`/shops`, {
    ...payload
  });

  return data;
};

/** Guest "Become a Pandit" flow: sign up → create shop → vendor dashboard */
export const createPanditProfileAsGuest = async (payload) => {
  const { firstName, lastName, email, password, phone, gender } = payload;

  let token;
  let user;

  try {
    const { data: signUpData } = await http.post(`/auth/sign-up`, {
      firstName,
      lastName,
      email,
      password,
      phone,
      gender: gender || 'male'
    });
    token = signUpData?.token;
    user = signUpData?.user;
  } catch (signUpError) {
    // Recover if a previous attempt created the user but shop create failed
    const msg = signUpError?.response?.data?.message || '';
    if (!String(msg).toLowerCase().includes('already exists')) {
      throw signUpError;
    }
    const { data: signInData } = await http.post(`/auth/sign-in`, { email, password });
    token = signInData?.token;
    user = signInData?.user;
  }

  if (!token) {
    throw new Error('Failed to create account');
  }

  // Avoid sending empty registrationNumber which triggers Mongo unique-null conflicts
  const { registrationNumber, ...shopPayload } = payload;
  const body = { ...shopPayload };
  if (registrationNumber && String(registrationNumber).trim()) {
    body.registrationNumber = String(registrationNumber).trim();
  }

  const { data: shopData } = await http.post(`/shops`, body, {
    headers: { Authorization: `Bearer ${token}` }
  });

  return {
    ...shopData,
    token,
    user: { ...user, role: 'vendor', isVerified: true }
  };
};

/** Guest "Sell Products" flow: sign up → create a simple product-selling shop → vendor dashboard.
 *  Mirrors createPanditProfileAsGuest but sends none of the Pandit-specific fields. */
export const createSellerShopAsGuest = async (payload) => {
  const { firstName, lastName, email, password, phone } = payload;

  let token;
  let user;

  try {
    const { data: signUpData } = await http.post(`/auth/sign-up`, {
      firstName,
      lastName,
      email,
      password,
      phone
    });
    token = signUpData?.token;
    user = signUpData?.user;
  } catch (signUpError) {
    // Recover if a previous attempt created the user but shop create failed
    const msg = signUpError?.response?.data?.message || '';
    if (!String(msg).toLowerCase().includes('already exists')) {
      throw signUpError;
    }
    const { data: signInData } = await http.post(`/auth/sign-in`, { email, password });
    token = signInData?.token;
    user = signInData?.user;
  }

  if (!token) {
    throw new Error('Failed to create account');
  }

  const { data: shopData } = await http.post(`/shops`, payload, {
    headers: { Authorization: `Bearer ${token}` }
  });

  return {
    ...shopData,
    token,
    user: { ...user, role: 'vendor', isVerified: true }
  };
};

export const getStripePublishableKey = async () => {
  const { data } = await http.get(`/settings/stripe-key`);
  return data;
};
export const getShopByUser = async () => {
  const { data } = await http.get(`/user/shop`);
  return data;
};

export const getShops = async () => {
  const { data } = await http.get(`/shops`);
  return data;
};

export const getAllCategoriesByUser = async () => {
  const { data } = await http.get(`/all-categories`);
  return data;
};

export const getCurrencies = async () => {
  const { data } = await http.get(`/currencies`);
  return data;
};
export const getCategoryTitle = async (category) => {
  const { data } = await http.get(`/category-title/${category}`);
  return data;
};

export const getCategoryBySlug = async (category) => {
  const { data } = await http.get(`/categories/${category}`);
  return data;
};

export const getCategorySlugs = async () => {
  const { data } = await http.get(`/categories-slugs`);
  return data;
};
export const getShopSlugs = async () => {
  const { data } = await http.get('/shops-slugs');
  return data;
};
export const getShopBySlug = async (shop) => {
  const { data } = await http.get(`/shops/${shop}`);
  return data;
};
export const getShopTitle = async (shop) => {
  const { data } = await http.get(`/shop-title/${shop}`);
  return data;
};

export const getSubCategoryTitle = async (subcategory) => {
  const { data } = await http.get(`/sub-category-title/${subcategory}`);
  return data;
};
export const getSubCategoryBySlug = async (subCategory) => {
  const { data } = await http.get(`/sub-categories/${subCategory}`);
  return data;
};

export const getSubCategorySlugs = async () => {
  const { data } = await http.get(`/sub-categories-slugs`);
  return data;
};

export const getChildCategoryBySlug = async (childCategory) => {
  const { data } = await http.get('/child-categories/' + childCategory);
  return data;
};

// export const contactUs = async (payload) => {
//   const { data } = await http.post(`/contact-us`, payload);
//   return data;
// };

// attributes
export const getAttributesByAdmin = async (page, search) => {
  const { data } = await http.get(`/admin/attributes?search=${search}&page=${page}`);
  return data;
};
export const getAttributeByAdmin = async (id) => {
  const { data } = await http.get(`/admin/attributes/${id}`);
  return data;
};
export const getAllAttributesByAdmin = async () => {
  const { data } = await http.get(`/admin/all-attributes`);
  return data;
};
export const addAttributeByAdmin = async (payload) => {
  const { data } = await http.post(`/admin/attributes`, payload);
  return data;
};
export const updateAttributeByAdmin = async ({ currentId, ...payload }) => {
  const { data } = await http.put(`/admin/attributes/${currentId}`, payload);
  return data;
};
export const deleteAttributeByAdmin = async (id) => {
  const { data } = await http.delete(`/admin/attributes/${id}`);
  return data;
};

// settings
export const getHomeSettingsByAdmin = async () => {
  const { data } = await http.get(`/admin/settings/home`);
  return data;
};
export const updateMainSettingsByAdmin = async (payload) => {
  const { data } = await http.put(`/admin/settings/main/${payload._id}`, payload);
  return data;
};

export const getSettingsByUser = async () => {
  const { data } = await http.get(`/settings/general-settings`);
  return data;
};
export const getMainSettingsByAdmin = async () => {
  const { data } = await http.get(`/admin/settings/main`);
  return data;
};

// Collections
export const getHomepageCollections = async (page = 1, limit = 10) => {
  const { data } = await http.get(`/getHomepageCollections?page=${page}&limit=${limit}`);
  return data;
};

export const getAllCollections = async (page = 1, limit = 10) => {
  const { data } = await http.get(`/allCollections?page=${page}&limit=${limit}`);
  return data;
};

export const getGeneralSettingsByAdmin = async () => {
  const { data } = await http.get(`/admin/settings/general`);
  return data;
};
export const getBrandingSettingsByAdmin = async () => {
  const { data } = await http.get(`/admin/settings/branding`);
  return data;
};
export const updateGeneralSettingsByAdmin = async (payload) => {
  const { data } = await http.put(`/admin/settings/general/${payload._id}`, payload);
  return data;
};
export const updateHomeSettingsByAdmin = async (payload) => {
  const { data } = await http.put(`/admin/settings/home/${payload._id}`, payload);
  return data;
};

export const updateBrandingSettingsByAdmin = async (payload) => {
  const { data } = await http.put(`/admin/settings/branding/${payload._id}`, payload);
  return data;
};

export const uploadFile = async (formData, config, cloudName) => {
  const cloud =
    cloudName && cloudName !== '********' && cloudName !== 'demo-cloud'
      ? cloudName
      : 'dmtkuwoaf';
  const { data } = await axios.post(
    `https://api.cloudinary.com/v1_1/${cloud}/image/upload`,
    formData,
    config
  );
  return data;
};

/** Backend signed upload (no Cloudinary upload_preset required) */
export const uploadImageToServer = async (file, config = {}) => {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await http.post(`/upload-image`, formData, {
    ...config,
    headers: {
      ...(config?.headers || {}),
      'Content-Type': 'multipart/form-data'
    }
  });
  return data;
};

export const getVendorBookingsByAdmin = async (vendorId) => {
  const { data } = await http.get(`/admin/bookings/by-vendor/${vendorId}`);
  return data;
};

/* ==========================================
   BLOG CATEGORY ADMIN
========================================== */

export const getBlogsByAdmin = async (page = 1, search = "") => {
  const { data } = await http.get(
    `/admin/blogs?page=${page}&search=${search}`
  );
  return data;
};

export const getBlogByAdmin = async (slug) => {
  const { data } = await http.get(`/admin/blogs/${slug}`);
  return data;
};

export const addBlogByAdmin = async (payload) => {
  const { data } = await http.post(`/admin/blogs`, payload);
  return data;
};

export const updateBlogByAdmin = async ({
  currentSlug,
  ...payload
}) => {
  const { data } = await http.put(
    `/admin/blogs/${currentSlug}`,
    payload
  );
  return data;
};

export const deleteBlogByAdmin = async (slug) => {
  const { data } = await http.delete(`/admin/blogs/${slug}`);
  return data;
};

export const changeBlogStatusByAdmin = async (slug) => {
  const { data } = await http.patch(
    `/admin/blogs/status/${slug}`
  );
  return data;
};


/* ==========================================
   BLOG ARTICLES ADMIN
========================================== */

export const getArticlesByAdmin = async (params) => {
  const { data } = await http.get(
    `/admin/articles?${params}`
  );
  return data;
};

export const getArticleByAdmin = async (id) => {
  const { data } = await http.get(
    `/admin/articles/${id}`
  );
  return data;
};

export const addArticleByAdmin = async (payload) => {
  const { data } = await http.post(
    `/admin/articles`,
    payload
  );
  return data;
};

export const updateArticleByAdmin = async ({
  id,
  ...payload
}) => {
  const { data } = await http.put(
    `/admin/articles/${id}`,
    payload
  );
  return data;
};

export const deleteArticleByAdmin = async (id) => {
  const { data } = await http.delete(
    `/admin/articles/${id}`
  );
  return data;
};

export const changeArticleStatusByAdmin = async (id) => {
  const { data } = await http.patch(
    `/admin/articles/status/${id}`
  );
  return data;
};

export const getLatestArticles = async (limit = 5) => {
  const { data } = await http.get(`/articles/latest?limit=${limit}`);
  return data;
};

export const getArticles = async (query = '') => {
  const { data } = await http.get(`/articles${query}`);
  return data;
};

export const getArticleByHandle = async (handle) => {
  const { data } = await http.get(`/articles/${handle}`);
  return data;
};

/* ==========================================
   CAREERS (PUBLIC)
========================================== */

export const getCareerJobs = async (query = '') => {
  const { data } = await http.get(`/careers/jobs${query}`);
  return data;
};

export const getCareerJobBySlug = async (slug) => {
  const { data } = await http.get(`/careers/jobs/${slug}`);
  return data;
};

export const applyToCareerJob = async (formData) => {
  const { data } = await http.post(`/careers/apply`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
  return data;
};

// Public branding (logo etc.) - same public endpoint used by the root layout server fetch.
export const getPublicBranding = async () => {
  const { data } = await http.get(`/settings/branding`);
  return data;
};

/* ==========================================
   CAREERS ADMIN
========================================== */

export const getCareerJobsByAdmin = async (params) => {
  const { data } = await http.get(`/admin/careers/jobs?${params}`);
  return data;
};

export const getCareerJobByAdmin = async (id) => {
  const { data } = await http.get(`/admin/careers/jobs/${id}`);
  return data;
};

export const addCareerJobByAdmin = async (payload) => {
  const { data } = await http.post(`/admin/careers/jobs`, payload);
  return data;
};

export const updateCareerJobByAdmin = async ({ id, ...payload }) => {
  const { data } = await http.put(`/admin/careers/jobs/${id}`, payload);
  return data;
};

export const deleteCareerJobByAdmin = async (id) => {
  const { data } = await http.delete(`/admin/careers/jobs/${id}`);
  return data;
};

export const changeCareerJobStatusByAdmin = async (id) => {
  const { data } = await http.patch(`/admin/careers/jobs/status/${id}`);
  return data;
};

export const getCareerApplicationsByAdmin = async (params) => {
  const { data } = await http.get(`/admin/careers/applications?${params}`);
  return data;
};

export const getCareerApplicationByAdmin = async (id) => {
  const { data } = await http.get(`/admin/careers/applications/${id}`);
  return data;
};

export const getCareerApplicationResumeUrl = async (id) => {
  const { data } = await http.get(`/admin/careers/applications/${id}/resume`);
  return data;
};

export const updateCareerApplicationStatusByAdmin = async ({ id, status }) => {
  const { data } = await http.patch(`/admin/careers/applications/status/${id}`, { status });
  return data;
};

export const deleteCareerApplicationByAdmin = async (id) => {
  const { data } = await http.delete(`/admin/careers/applications/${id}`);
  return data;
};

export const getCareerStatsByAdmin = async () => {
  const { data } = await http.get(`/admin/careers/stats`);
  return data;
};

// ---------------- Puja Combos ----------------
export const getPujaCombosByAdmin = async (params) => {
  const { data } = await http.get(`/admin/puja-combos?${params}`);
  return data;
};
export const getPujaComboByAdmin = async (slug) => {
  const { data } = await http.get(`/admin/puja-combos/${slug}`);
  return data;
};
export const getPujaComboPreviewByAdmin = async (slug) => {
  const { data } = await http.get(`/admin/puja-combos/${slug}/preview`);
  return data;
};
export const getPujaComboOptionsByAdmin = async (masterServiceId = '') => {
  const { data } = await http.get(`/admin/puja-combos/options?masterServiceId=${masterServiceId}`);
  return data;
};
export const createPujaComboByAdmin = async (payload) => {
  const { data } = await http.post(`/admin/puja-combos`, payload);
  return data;
};
export const updatePujaComboByAdmin = async ({ slug, ...payload }) => {
  const { data } = await http.put(`/admin/puja-combos/${slug}`, payload);
  return data;
};
export const togglePujaComboStatusByAdmin = async (slug) => {
  const { data } = await http.patch(`/admin/puja-combos/${slug}/toggle-status`);
  return data;
};
export const togglePujaComboFeaturedByAdmin = async (slug) => {
  const { data } = await http.patch(`/admin/puja-combos/${slug}/toggle-featured`);
  return data;
};
export const deletePujaComboByAdmin = async (slug) => {
  const { data } = await http.delete(`/admin/puja-combos/${slug}`);
  return data;
};
export const getPujaCombos = async (params = '') => {
  const { data } = await http.get(`/puja-combos?${params}`);
  return data;
};
export const getPujaComboBySlug = async (slug) => {
  const { data } = await http.get(`/puja-combos/${encodeURIComponent(slug)}`);
  return data;
};
export const requestRecording = async (bookingId) => {
  const { data } = await http.post(`/bookings/${bookingId}/recording-request`);
  return data;
};

export const reviewRecordingRequest = async ({ bookingId, requestId, action }) => {
  const { data } = await http.put(`/admin/bookings/${bookingId}/recording-request/${requestId}`, { action });
  return data;
};