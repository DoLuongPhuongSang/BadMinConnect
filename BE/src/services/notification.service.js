const admin = require("firebase-admin");
const serviceAccount = require("../../src/secrets/uit-22521237-firebase-adminsdk-fbsvc-174103db25.json");
const Notification = require("../models/Notification");

if (!admin.apps.length) {
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

exports.pushNotification = async (token, title, body) => {
  try {
    await admin.messaging().send({
      token,
      notification: { title, body },
    });

    console.log("FCM Delivered:", title);
  } catch (err) {
    console.error("FCM error:", err);
  }
};

exports.createNotification = async (userId, type, title, body, data = {}) => {
  try {
    const notification = new Notification({
      userId,
      type,
      title,
      body,
      data,
      read: false,
    });

    await notification.save();
    return notification;
  } catch (err) {
    console.error("Create notification error:", err);
    throw err;
  }
};

exports.sendNotificationToUser = async (io, userId, type, title, body, data = {}) => {
  try {
    const User = require("../models/User");
    const user = await User.findById(userId);

    if (!user) {
      console.error(`User ${userId} not found`);
      return { success: false, error: "User not found" };
    }

    // Lưu notification vào database
    const notification = await exports.createNotification(userId, type, title, body, data);

    // Kiểm tra user có đang online không (qua socket)
    const sockets = await io.in(userId.toString()).fetchSockets();
    const isOnline = sockets.length > 0;

    let viaFCM = false;
    let viaSocket = false;

    // Gửi FCM nếu có token và user không online (hoặc gửi cả hai)
    if (user.fcmToken) {
      try {
        await exports.pushNotification(user.fcmToken, title, body);
        viaFCM = true;
      } catch (err) {
        console.error("FCM push error:", err);
      }
    }

    // Gửi socket realtime nếu user online
    if (isOnline) {
      io.to(userId.toString()).emit("notification", {
        _id: notification._id,
        type: notification.type,
        title: notification.title,
        body: notification.body,
        data: notification.data,
        read: notification.read,
        createdAt: notification.createdAt,
      });
      viaSocket = true;
    }

    return {
      success: true,
      notificationId: notification._id,
      viaFCM,
      viaSocket,
    };
  } catch (err) {
    console.error("Send notification error:", err);
    return { success: false, error: err.message };
  }
};
