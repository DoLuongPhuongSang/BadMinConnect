import api from "./api";
import socketService from "./socketService";

class NotificationService {
  constructor() {
    this.notificationListeners = new Set();
  }

  // ------------------------------
  // Tạm bỏ qua push notification Expo
  // ------------------------------
  async requestPushPermission() {
    console.log("Push notification disabled in Expo Go");
    return null;
  }

  listenForegroundMessages() {
    console.log("Foreground notifications disabled in Expo Go");
  }

  // ------------------------------
  // Socket realtime - sử dụng socketService tập trung
  // ------------------------------
  setupNotificationListener(callback) {
    if (!callback) return;

    const handler = (data) => {
      callback(data);
    };

    socketService.onNotification(handler);
    this.notificationListeners.add(handler);

    return () => {
      socketService.off("notification", handler);
      this.notificationListeners.delete(handler);
    };
  }

  removeNotificationListener(handler) {
    if (handler) {
      socketService.off("notification", handler);
      this.notificationListeners.delete(handler);
    }
  }

  // ------------------------------
  // API Methods
  // ------------------------------
  async getNotifications(page = 1, limit = 20, read = null) {
    try {
      const params = { page, limit };
      if (read !== null) {
        params.read = read;
      }
      const response = await api.get("/api/notifications", { params });
      return response.data;
    } catch (error) {
      console.error("Get notifications error:", error);
      throw error;
    }
  }

  async markAsRead(notificationId) {
    try {
      const response = await api.put(
        `/api/notifications/${notificationId}/read`
      );
      return response.data;
    } catch (error) {
      console.error("Mark as read error:", error);
      throw error;
    }
  }

  async markAllAsRead() {
    try {
      const response = await api.put("/api/notifications/read-all");
      return response.data;
    } catch (error) {
      console.error("Mark all as read error:", error);
      throw error;
    }
  }

  async getUnreadCount() {
    try {
      const response = await api.get("/api/notifications/unread-count");
      return response.data.unreadCount || 0;
    } catch (error) {
      console.error("Get unread count error:", error);
      return 0;
    }
  }

  async sendNotification(userId, title, body, type = "system", data = {}) {
    try {
      const response = await api.post("/api/notifications/send", {
        userId,
        title,
        body,
        type,
        data,
      });
      return response.data;
    } catch (error) {
      console.error("Send notification error:", error);
      throw error;
    }
  }
}

export const notificationService = new NotificationService();
