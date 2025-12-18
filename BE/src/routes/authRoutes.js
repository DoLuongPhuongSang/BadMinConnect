const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const firebaseAuthController = require("../controllers/firebaseAuthController");
const { protect } = require("../middleware/auth");

// Public routes
router.post("/register", authController.register);
router.post("/login", authController.login);
router.post("/request-otp", authController.requestOTP);
router.post("/verify-otp", authController.verifyOTP);
router.post("/reset-password", authController.resetPassword);

// Firebase auth routes
router.post("/firebase/login", firebaseAuthController.firebaseLogin);
router.post(
  "/firebase/link",
  protect,
  firebaseAuthController.linkFirebaseAccount
);

// Protected routes
router.get("/me", protect, authController.getCurrentUser);
router.post("/logout", protect, authController.logout);
router.patch("/update-public-key", protect, authController.updatePublicKey);

module.exports = router;
