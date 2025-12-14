// import * as Notifications from "expo-notifications";
// import * as Permissions from "expo-permissions";
import { io } from "socket.io-client";
import Toast from "react-native-toast-message";
import AsyncStorage from "@react-native-async-storage/async-storage";

class NotificationService {
  constructor() {
    this.socket = null;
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
  // Socket realtime vẫn giữ
  // ------------------------------
  async connectSocket() {
    const token = await AsyncStorage.getItem("token");
    if (!token) return;

    this.socket = io("http://10.0.121.115:3000", {
      auth: { token },
      transports: ["websocket"],
    });

    this.socket.on("connect", () =>
      console.log("Socket connected:", this.socket.id)
    );
    this.socket.on("notification", (data) =>
      Toast.show({ type: "info", text1: data.title, text2: data.body })
    );
    this.socket.on("disconnect", () => console.log("Socket disconnected"));
  }

  async sendNotification(userId, title, body) {
    try {
      const token = await AsyncStorage.getItem("token");
      const res = await fetch("http://10.233.88.85:3000/notify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId, title, body }),
      });
      const data = await res.json();
      console.log("Notification API response:", data);
      return data;
    } catch (error) {
      console.error("Notification API error:", error);
    }
  }
}

export const notificationService = new NotificationService();
