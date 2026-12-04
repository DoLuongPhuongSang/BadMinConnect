const express = require("express");
const router = express.Router();
const paymentController = require("../controllers/payment.controller");
const { protect } = require("../middleware/auth");

// All routes require authentication
router.use(protect);

// Process payment
router.post("/process", paymentController.processPayment);

// Get payment status
router.get("/:bookingId/status", paymentController.getPaymentStatus);

// Refund payment
router.post("/:bookingId/refund", paymentController.refundPayment);

module.exports = router;

