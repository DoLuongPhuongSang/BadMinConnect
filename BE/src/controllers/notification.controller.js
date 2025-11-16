const User = require("../models/User");
const { pushNotification } = require("../services/notification.service");

exports.sendNotification = async (req, res) => {
  try {
    const { userId, title, body } = req.body;

    if (!userId || !title || !body) {
      return res.status(400).json({ message: "Missing fields" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    // Gửi FCM nếu có token
    if (user.fcmToken) {
      await pushNotification(user.fcmToken, title, body);
    }

    // Gửi socket realtime
    req.io.to(userId).emit("notification", { title, body });

    return res.json({
      message: "Notification sent",
      viaFCM: !!user.fcmToken,
      viaSocket: true
    });
  } catch (err) {
    console.error("Notification error:", err);
    return res.status(500).json({ message: "Server error" });
  }
};
