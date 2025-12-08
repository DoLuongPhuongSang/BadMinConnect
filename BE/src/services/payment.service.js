/**
 * Payment Service - Mock Payment Processing
 * Simulates payment gateway processing for Momo and ZaloPay
 */

/**
 * Process payment with mock delay
 * @param {Number} amount - Payment amount
 * @param {String} paymentMethod - Payment method (momo, zalopay)
 * @param {String} bookingId - Booking ID
 * @returns {Promise<Object>} Payment result
 */
const processPayment = async (amount, paymentMethod, bookingId) => {
  return new Promise((resolve, reject) => {
    // Simulate payment processing delay (2-3 seconds)
    const delay = Math.random() * 1000 + 2000; // 2000-3000ms

    setTimeout(() => {
      // Mock payment success (95% success rate for demo)
      const isSuccess = Math.random() > 0.05;

      if (isSuccess) {
        const transactionId = `TXN${Date.now()}${Math.floor(Math.random() * 10000)}`;
        
        resolve({
          success: true,
          transactionId,
          amount,
          paymentMethod,
          bookingId,
          status: "paid",
          paidAt: new Date(),
          message: `Thanh toán thành công qua ${paymentMethod === "momo" ? "Momo" : "ZaloPay"}`,
        });
      } else {
        reject({
          success: false,
          error: "PAYMENT_FAILED",
          message: "Thanh toán thất bại. Vui lòng thử lại.",
        });
      }
    }, delay);
  });
};

/**
 * Verify payment status
 * @param {String} transactionId - Transaction ID
 * @returns {Promise<Object>} Payment status
 */
const verifyPayment = async (transactionId) => {
  return new Promise((resolve) => {
    // Simulate verification delay
    setTimeout(() => {
      resolve({
        transactionId,
        status: "paid",
        verifiedAt: new Date(),
      });
    }, 500);
  });
};

/**
 * Process refund
 * @param {String} transactionId - Transaction ID
 * @param {Number} amount - Refund amount
 * @returns {Promise<Object>} Refund result
 */
const refundPayment = async (transactionId, amount) => {
  return new Promise((resolve, reject) => {
    // Simulate refund processing delay
    const delay = Math.random() * 1000 + 1500; // 1500-2500ms

    setTimeout(() => {
      // Mock refund success (90% success rate)
      const isSuccess = Math.random() > 0.1;

      if (isSuccess) {
        resolve({
          success: true,
          transactionId,
          refundId: `REF${Date.now()}${Math.floor(Math.random() * 10000)}`,
          amount,
          refundedAt: new Date(),
          message: "Hoàn tiền thành công",
        });
      } else {
        reject({
          success: false,
          error: "REFUND_FAILED",
          message: "Hoàn tiền thất bại. Vui lòng liên hệ hỗ trợ.",
        });
      }
    }, delay);
  });
};

module.exports = {
  processPayment,
  verifyPayment,
  refundPayment,
};

