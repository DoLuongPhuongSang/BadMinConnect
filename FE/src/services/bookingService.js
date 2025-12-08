import api from "./api";

/**
 * Booking Service - Handle booking API calls
 */

/**
 * Create a new booking
 * @param {Object} bookingData - Booking data
 * @param {String} bookingData.slotId - Slot ID
 * @param {String} bookingData.courtId - Court ID (optional)
 * @param {String} bookingData.bookingDate - Booking date
 * @param {String} bookingData.startTime - Start time
 * @param {String} bookingData.endTime - End time
 * @param {Number} bookingData.duration - Duration in hours
 * @param {Number} bookingData.totalPrice - Total price
 * @param {String} bookingData.paymentMethod - Payment method (momo, zalopay, cash)
 * @returns {Promise<Object>} Created booking
 */
export const createBooking = async (bookingData) => {
  try {
    const response = await api.post("/api/bookings", bookingData);

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error("Create booking error:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message || "Tạo booking thất bại",
      data: error.response?.data,
    };
  }
};

/**
 * Get user's bookings
 * @param {String} status - Filter by status (optional)
 * @returns {Promise<Object>} List of bookings
 */
export const getMyBookings = async (status = null) => {
  try {
    const params = status ? { status } : {};
    const response = await api.get("/api/bookings/my", { params });

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error("Get my bookings error:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message || "Lỗi lấy danh sách booking",
      data: error.response?.data,
    };
  }
};

/**
 * Get booking by ID
 * @param {String} id - Booking ID
 * @returns {Promise<Object>} Booking details
 */
export const getBookingById = async (id) => {
  try {
    const response = await api.get(`/api/bookings/${id}`);

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error("Get booking by ID error:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message || "Lỗi lấy thông tin booking",
      data: error.response?.data,
    };
  }
};

/**
 * Cancel a booking
 * @param {String} id - Booking ID
 * @returns {Promise<Object>} Cancellation result
 */
export const cancelBooking = async (id) => {
  try {
    const response = await api.put(`/api/bookings/${id}/cancel`);

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error("Cancel booking error:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message || "Hủy booking thất bại",
      data: error.response?.data,
    };
  }
};

/**
 * Update payment status
 * @param {String} id - Booking ID
 * @param {String} paymentStatus - Payment status (pending, paid, refunded)
 * @returns {Promise<Object>} Update result
 */
export const updatePaymentStatus = async (id, paymentStatus) => {
  try {
    const response = await api.put(`/api/bookings/${id}/payment`, {
      paymentStatus,
    });

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error("Update payment status error:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message || "Cập nhật trạng thái thanh toán thất bại",
      data: error.response?.data,
    };
  }
};

const bookingService = {
  createBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  updatePaymentStatus,
};

export default bookingService;

