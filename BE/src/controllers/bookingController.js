const Booking = require("../models/Booking");
const Slot = require("../models/Slot");
const paymentService = require("../services/payment.service");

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

exports.createBooking = async (req, res) => {
  try {
    const {
      slotId,
      courtId,
      bookingDate,
      startTime,
      endTime,
      duration,
      totalPrice,
      paymentMethod,
    } = req.body;

    const booking = new Booking({
      user: req.user._id,
      slot: slotId,
      court: courtId || null,
      bookingDate: new Date(bookingDate),
      startTime,
      endTime,
      duration,
      totalPrice,
      paymentMethod: paymentMethod || "cash",
      paymentStatus: "pending",
      status: "pending",
    });

    await booking.save();

    if (paymentMethod === "momo" || paymentMethod === "zalopay") {
      try {
        const paymentResult = await paymentService.processPayment(
          totalPrice,
          paymentMethod,
          booking._id.toString()
        );

        booking.paymentStatus = "paid";
        booking.status = "confirmed";
        await booking.save();

        if (slotId) {
          const slot = await Slot.findById(slotId);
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

        const populatedBooking = await Booking.findById(booking._id)
          .populate("user", "username email phone avatar")
          .populate("slot", "title date startTime endTime")
          .populate("court", "name address");

        return res.status(201).json({
          success: true,
          message: paymentResult.message,
          booking: populatedBooking,
          payment: paymentResult,
        });
      } catch (paymentError) {
        const populatedBooking = await Booking.findById(booking._id)
          .populate("user", "username email phone avatar")
          .populate("slot", "title date startTime endTime")
          .populate("court", "name address");

        return res.status(201).json({
          success: false,
          message: paymentError.message || "Thanh toán thất bại. Booking đã được tạo với trạng thái chờ thanh toán.",
          booking: populatedBooking,
          paymentError: paymentError.error,
        });
      }
    }

    const populatedBooking = await Booking.findById(booking._id)
      .populate("user", "username email phone avatar")
      .populate("slot", "title date startTime endTime")
      .populate("court", "name address");

    res.status(201).json({
      success: true,
      message: "Booking đã được tạo. Vui lòng thanh toán tại sân.",
      booking: populatedBooking,
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

exports.getMyBookings = async (req, res) => {
  try {
    const { status } = req.query;

    let query = { user: req.user._id };

    if (status) {
      query.status = status;
    }

    const bookings = await Booking.find(query)
      .populate("slot", "title date startTime endTime address location")
      .populate("court", "name address")
      .sort({ bookingDate: -1, createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getBookingById = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id)
      .populate("user", "username email phone avatar")
      .populate("slot", "title description date startTime endTime address location organizer")
      .populate("court", "name address images priceRange rating");

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.user._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to view this booking" });
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateBookingStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update this booking" });
    }

    booking.status = status;
    await booking.save();

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.cancelBooking = async (req, res) => {
  try {
    const { id } = req.params;

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to cancel this booking" });
    }

    if (booking.status === "cancelled") {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }

    booking.status = "cancelled";
    await booking.save();

    if (booking.slot) {
      const slot = await Slot.findById(booking.slot);
      if (slot) {
        const participantIndex = slot.participants.findIndex(
          p => p.user.toString() === req.user._id.toString()
        );
        if (participantIndex !== -1) {
          slot.participants[participantIndex].status = "cancelled";
          await slot.save();
        }
      }
    }

    res.json({ message: "Booking cancelled successfully", booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updatePaymentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { paymentStatus } = req.body;

    const booking = await Booking.findById(id);

    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }

    booking.paymentStatus = paymentStatus;

    if (paymentStatus === "paid") {
      booking.status = "confirmed";
      if (booking.slot) {
        await addOrConfirmParticipant(booking.slot, booking.user);
      }
    }

    await booking.save();

    if (paymentStatus === "paid" && booking.slot) {
      const slot = await Slot.findById(booking.slot);
      if (slot) {
        const existingParticipant = slot.participants.find(
          p => p.user.toString() === booking.user.toString()
        );
        if (!existingParticipant) {
          slot.participants.push({
            user: booking.user,
            status: "confirmed",
            joinedAt: new Date()
          });
          await slot.save();
        }
      }
    }

    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
