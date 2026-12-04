const User = require("../models/User");
const Notification = require("../models/Notification");
const { sendNotificationToUser } = require("../services/notification.service");

exports.sendNotification = async (req, res) => {
  try {
    const { userId, title, body, type = "system", data = {} } = req.body;

    if (!userId || !title || !body) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const result = await sendNotificationToUser(
      req.io,
      userId,
      type,
      title,
      body,
      data
    );

    if (!result.success) {
      return res.status(500).json({ message: result.error || "Failed to send notification" });
    }

    return res.json({
      message: "Notification sent",
      notificationId: result.notificationId,
      viaFCM: result.viaFCM,
      viaSocket: result.viaSocket,
    });
  } catch (err) {
    console.error("Notification error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getNotifications = async (req, res) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, read } = req.query;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const query = { userId };
    if (read !== undefined) {
      query.read = read === "true";
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await Notification.countDocuments(query);
    const totalPages = Math.ceil(total / limitNum);

    return res.json({
      success: true,
      notifications,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        hasMore: pageNum < totalPages,
      },
    });
  } catch (err) {
    console.error("Get notifications error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.markAsRead = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const notification = await Notification.findOne({
      _id: id,
      userId,
    });

    if (!notification) {
      return res.status(404).json({ message: "Notification not found" });
    }

    if (!notification.read) {
      notification.read = true;
      notification.readAt = new Date();
      await notification.save();
    }

    return res.json({
      success: true,
      message: "Notification marked as read",
      notification,
    });
  } catch (err) {
    console.error("Mark as read error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.markAllAsRead = async (req, res) => {
  try {
    const userId = req.user.id;

    const result = await Notification.updateMany(
      { userId, read: false },
      {
        $set: {
          read: true,
          readAt: new Date(),
        },
      }
    );

    return res.json({
      success: true,
      message: "All notifications marked as read",
      updatedCount: result.modifiedCount,
    });
  } catch (err) {
    console.error("Mark all as read error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};

exports.getUnreadCount = async (req, res) => {
  try {
    const userId = req.user.id;

    const count = await Notification.countDocuments({
      userId,
      read: false,
    });

    return res.json({
      success: true,
      unreadCount: count,
    });
  } catch (err) {
    console.error("Get unread count error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
