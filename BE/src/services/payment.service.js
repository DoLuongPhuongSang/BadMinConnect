const processPayment = async (amount, paymentMethod, bookingId) => {
  return new Promise((resolve, reject) => {
    const delay = Math.random() * 1000 + 2000;

    setTimeout(() => {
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

const verifyPayment = async (transactionId) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        transactionId,
        status: "paid",
        verifiedAt: new Date(),
      });
    }, 500);
  });
};

const refundPayment = async (transactionId, amount) => {
  return new Promise((resolve, reject) => {
    const delay = Math.random() * 1000 + 1500;

    setTimeout(() => {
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

