const express = require("express");
const router = express.Router();
const userController = require("../controllers/userController");
const { protect } = require("../middleware/auth");
const upload = require("../middleware/upload");

router.use(protect);

// Lấy profile của người dùng hiện tại
router.get("/profile", userController.getProfile);

// Upload avatar
router.post(
  "/upload-avatar",
  upload.single("avatar"),
  userController.uploadAvatar
);

// Cập nhật profile của người dùng hiện tại
router.put("/profile", userController.updateProfile);

// Lấy danh sách người chơi
router.get("/players", userController.getPlayers);

// Lấy thông tin 1 người chơi theo ID
router.get("/players/:playerId", userController.getPlayerById);

// Lưu FCM token
router.put("/save-fcm", userController.saveFcmToken);

module.exports = router;
