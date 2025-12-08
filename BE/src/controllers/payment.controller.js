const paymentService = require("../services/payment.service");
const Booking = require("../models/Booking");

/**
 * Process payment for a booking
 * POST /api/payments/process
 */
exports.processPayment = async (req, res) => {
  try {
    const { bookingId, amount, paymentMethod } = req.body;

    // Validate input
    if (!bookingId || !amount || !paymentMethod) {
      return res.status(400).json({
        success: false,
        message: "Thiếu thông tin thanh toán",
      });
    }

    if (!["momo", "zalopay"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Phương thức thanh toán không hợp lệ",
      });
    }

    // Check if booking exists
    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy booking",
      });
    }

    // Check if user owns the booking
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Không có quyền thanh toán booking này",
      });
    }

    // Check if already paid
    if (booking.paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "Booking đã được thanh toán",
      });
    }

    // Process payment
    try {
      const paymentResult = await paymentService.processPayment(
        amount,
        paymentMethod,
        bookingId
      );

      // Update booking payment status
      booking.paymentStatus = "paid";
      booking.status = "confirmed";
      await booking.save();

      res.json({
        success: true,
        message: paymentResult.message,
        data: {
          booking: booking,
          payment: paymentResult,
        },
      });
    } catch (paymentError) {
      // Payment failed
      res.status(400).json({
        success: false,
        message: paymentError.message || "Thanh toán thất bại",
        error: paymentError.error,
      });
    }
  } catch (error) {
    console.error("Process payment error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Lỗi xử lý thanh toán",
    });
  }
};

/**
 * Get payment status for a booking
 * GET /api/payments/:bookingId/status
 */
exports.getPaymentStatus = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId)
      .populate("user", "username email phone")
      .populate("slot", "title date startTime endTime")
      .populate("court", "name address");

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy booking",
      });
    }

    // Check if user owns the booking
    if (booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Không có quyền xem thông tin thanh toán",
      });
    }

    res.json({
      success: true,
      data: {
        bookingId: booking._id,
        paymentMethod: booking.paymentMethod,
        paymentStatus: booking.paymentStatus,
        totalPrice: booking.totalPrice,
        bookingStatus: booking.status,
        createdAt: booking.createdAt,
        updatedAt: booking.updatedAt,
      },
    });
  } catch (error) {
    console.error("Get payment status error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Lỗi lấy trạng thái thanh toán",
    });
  }
};

/**
 * Refund payment for a booking
 * POST /api/payments/:bookingId/refund
 */
exports.refundPayment = async (req, res) => {
  try {
    const { bookingId } = req.params;

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy booking",
      });
    }

    // Check if user owns the booking
    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Không có quyền hoàn tiền booking này",
      });
    }

    // Check if already refunded
    if (booking.paymentStatus === "refunded") {
      return res.status(400).json({
        success: false,
        message: "Booking đã được hoàn tiền",
      });
    }

    // Check if paid
    if (booking.paymentStatus !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Booking chưa được thanh toán",
      });
    }

    // Process refund
    try {
      const transactionId = `TXN${booking._id}`; // Mock transaction ID
      const refundResult = await paymentService.refundPayment(
        transactionId,
        booking.totalPrice
      );

      // Update booking payment status
      booking.paymentStatus = "refunded";
      booking.status = "cancelled";
      await booking.save();

      res.json({
        success: true,
        message: refundResult.message,
        data: {
          booking: booking,
          refund: refundResult,
        },
      });
    } catch (refundError) {
      res.status(400).json({
        success: false,
        message: refundError.message || "Hoàn tiền thất bại",
        error: refundError.error,
      });
    }
  } catch (error) {
    console.error("Refund payment error:", error);
    res.status(500).json({
      success: false,
      message: error.message || "Lỗi xử lý hoàn tiền",
    });
  }
};

