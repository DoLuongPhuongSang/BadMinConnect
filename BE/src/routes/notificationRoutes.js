const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const notificationController = require("../controllers/notification.controller");

// All routes require authentication
router.use(protect);

// Get notifications with pagination
router.get("/", notificationController.getNotifications);

// Get unread count
router.get("/unread-count", notificationController.getUnreadCount);

// Mark notification as read
router.put("/:id/read", notificationController.markAsRead);

// Mark all notifications as read
router.put("/read-all", notificationController.markAllAsRead);

// Send notification (admin/system use)
router.post("/send", notificationController.sendNotification);

module.exports = router;

