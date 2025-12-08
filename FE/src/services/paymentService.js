import api from "./api";

/**
 * Payment Service - Handle payment API calls
 */

/**
 * Process payment for a booking
 * @param {String} bookingId - Booking ID
 * @param {Number} amount - Payment amount
 * @param {String} paymentMethod - Payment method (momo, zalopay)
 * @returns {Promise<Object>} Payment result
 */
export const processPayment = async (bookingId, amount, paymentMethod) => {
  try {
    const response = await api.post("/api/payments/process", {
      bookingId,
      amount,
      paymentMethod,
    });

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error("Process payment error:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message || "Thanh toán thất bại",
      data: error.response?.data,
    };
  }
};

/**
 * Get payment status for a booking
 * @param {String} bookingId - Booking ID
 * @returns {Promise<Object>} Payment status
 */
export const getPaymentStatus = async (bookingId) => {
  try {
    const response = await api.get(`/api/payments/${bookingId}/status`);

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error("Get payment status error:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message || "Lỗi lấy trạng thái thanh toán",
      data: error.response?.data,
    };
  }
};

/**
 * Refund payment for a booking
 * @param {String} bookingId - Booking ID
 * @returns {Promise<Object>} Refund result
 */
export const refundPayment = async (bookingId) => {
  try {
    const response = await api.post(`/api/payments/${bookingId}/refund`);

    return {
      success: true,
      data: response.data,
    };
  } catch (error) {
    console.error("Refund payment error:", error);
    return {
      success: false,
      error: error.response?.data?.message || error.message || "Hoàn tiền thất bại",
      data: error.response?.data,
    };
  }
};

const paymentService = {
  processPayment,
  getPaymentStatus,
  refundPayment,
};

export default paymentService;

