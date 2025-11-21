import { io } from "socket.io-client";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { SOCKET_URL } from "../config/api.config";

class SocketService {
  constructor() {
    this.socket = null;
    this.listeners = new Map();
  }

  async connect() {
    if (this.socket?.connected) {
      return this.socket;
    }

    try {
      const token = await AsyncStorage.getItem("token");
      if (!token) {
        throw new Error("No authentication token");
      }

      console.log("🔌 Connecting to socket:", SOCKET_URL);

      this.socket = io(SOCKET_URL, {  // ← Dùng config
        auth: { token },
        transports: ['websocket', 'polling'],  // ← Thêm polling fallback
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5,
      });

      this.socket.on("connect", () => {
        console.log("✅ Socket connected:", this.socket.id);
      });

      this.socket.on("disconnect", (reason) => {
        console.log("🔌 Socket disconnected:", reason);
      });

      this.socket.on("connect_error", (error) => {
        console.error("❌ Socket connection error:", error.message);
      });

      this.socket.on("error", (error) => {
        console.error("❌ Socket error:", error);
      });

      return this.socket;
    } catch (error) {
      console.error("❌ Failed to connect socket:", error);
      throw error;
    }
  }

  disconnect() {
    if (this.socket) {
      this.listeners.forEach((callback, event) => {
        this.socket.off(event, callback);
      });
      this.listeners.clear();
      this.socket.disconnect();
      this.socket = null;
      console.log("🔌 Socket disconnected");
    }
  }

  isConnected() {
    return this.socket?.connected || false;
  }

  on(event, callback) {
    if (!this.socket) {
      console.warn("⚠️ Socket not connected");
      return;
    }

    this.socket.on(event, callback);
    this.listeners.set(event, callback);
  }

  off(event) {
    if (!this.socket) return;
    const callback = this.listeners.get(event);

    if (callback) {
      this.socket.off(event, callback);
      this.listeners.delete(event);
    }
  }

  emit(event, data) {
    if (!this.socket?.connected) {
      console.warn("⚠️ Socket not connected, cannot emit:", event);
      return;
    }
    this.socket.emit(event, data);
  }

  joinConversation(conversationId) {
    this.emit("join_conversation", conversationId);
  }

  leaveConversation(conversationId) {
    this.emit("leave_conversation", conversationId);
  }

  sendMessage(data) {
    this.emit("send_message", data);
  }

  startTyping(conversationId) {
    this.emit("typing_start", { conversationId });
  }

  stopTyping(conversationId) {
    this.emit("typing_stop", { conversationId });
  }

  markAsRead(conversationId, messageIds) {
    this.emit("mark_as_read", { conversationId, messageIds });
  }

  getOnlineStatus(userIds) {
    this.emit("get_online_status", { userIds });
  }
}

export default new SocketService();