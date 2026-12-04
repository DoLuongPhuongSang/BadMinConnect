const express = require("express");
const router = express.Router();
const bookingController = require("../controllers/bookingController");
const { protect } = require("../middleware/auth");

router.get("/my", protect, bookingController.getMyBookings);
router.get("/:id", protect, bookingController.getBookingById);

router.post("/", protect, bookingController.createBooking);
router.put("/:id/status", protect, bookingController.updateBookingStatus);
router.put("/:id/cancel", protect, bookingController.cancelBooking);
router.put("/:id/payment", protect, bookingController.updatePaymentStatus);

module.exports = router;
