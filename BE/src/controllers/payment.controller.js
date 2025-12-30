const paymentService = require("../services/payment.service");
const Booking = require("../models/Booking");
const Slot = require("../models/Slot");

const addOrConfirmParticipant = async (slotId, userId) => {
  const slot = await Slot.findById(slotId);
  if (!slot) {
    return;
  }

  const participantIndex = slot.participants.findIndex(
    p => p.user.toString() === userId.toString()
  );

  if (participantIndex === -1) {
    slot.participants.push({
      user: userId,
      joinedAt: new Date(),
      status: "confirmed",
    });
  } else {
    if (slot.participants[participantIndex].status !== "confirmed") {
      slot.participants[participantIndex].status = "confirmed";
      slot.participants[participantIndex].joinedAt = new Date();
    }
  }

  await slot.save();
};

exports.processPayment = async (req, res) => {
  try {
    const { bookingId, amount, paymentMethod } = req.body;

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

    const booking = await Booking.findById(bookingId);

    if (!booking) {
      return res.status(404).json({
        success: false,
        message: "Không tìm thấy booking",
      });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Không có quyền thanh toán booking này",
      });
    }

    if (booking.paymentStatus === "paid") {
      return res.status(400).json({
        success: false,
        message: "Booking đã được thanh toán",
      });
    }

    try {
      const paymentResult = await paymentService.processPayment(
        amount,
        paymentMethod,
        bookingId
      );

      booking.paymentStatus = "paid";
      booking.status = "confirmed";
      await booking.save();

      if (booking.slot) {
        const Slot = require("../models/Slot");
        const slot = await Slot.findById(booking.slot);
        if (slot) {
          const existingParticipant = slot.participants.find(
            p => p.user.toString() === req.user._id.toString()
          );
          if (!existingParticipant) {
            slot.participants.push({
              user: req.user._id,
              status: "confirmed",
              joinedAt: new Date()
            });
            await slot.save();
          }
        }
      }

      res.json({
        success: true,
        message: paymentResult.message,
        data: {
          booking: booking,
          payment: paymentResult,
        },
      });
    } catch (paymentError) {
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

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: "Không có quyền hoàn tiền booking này",
      });
    }

    if (booking.paymentStatus === "refunded") {
      return res.status(400).json({
        success: false,
        message: "Booking đã được hoàn tiền",
      });
    }

    if (booking.paymentStatus !== "paid") {
      return res.status(400).json({
        success: false,
        message: "Booking chưa được thanh toán",
      });
    }

    try {
      const transactionId = `TXN${booking._id}`;
      const refundResult = await paymentService.refundPayment(
        transactionId,
        booking.totalPrice
      );

      booking.paymentStatus = "refunded";
      booking.status = "cancelled";
      await booking.save();

      if (booking.slot) {
        const Slot = require("../models/Slot");
        const slot = await Slot.findById(booking.slot);
        if (slot) {
          const participantIndex = slot.participants.findIndex(
            p => p.user.toString() === booking.user.toString()
          );
          if (participantIndex !== -1) {
            slot.participants[participantIndex].status = "cancelled";
            await slot.save();
          }
        }
      }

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

