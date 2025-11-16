const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { protect } = require("../middleware/auth");

router.use(protect);

// Lấy danh sách người chơi
router.get("/players", userController.getPlayers);

// Lấy thông tin 1 người chơi theo ID
router.get("/players/:playerId", userController.getPlayerById);

// Cập nhật profile của người dùng hiện tại
router.put("/profile", userController.updateProfile);

// Lưu FCM token
router.put("/save-fcm", userController.saveFcmToken);

module.exports = router;
