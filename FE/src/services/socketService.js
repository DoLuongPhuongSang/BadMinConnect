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

      this.socket = io(SOCKET_URL, {
        auth: { token },
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionDelay: 2000,
        reconnectionDelayMax: 10000,
        reconnectionAttempts: 3,
        timeout: 10000,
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
      // Remove all event listeners
      this.listeners.forEach((callbacks, event) => {
        callbacks.forEach((callback) => {
          this.socket.off(event, callback);
        });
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

    // Add to socket.io
    this.socket.on(event, callback);

    // Track in listeners Map (store Set of callbacks per event)
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(callback);
  }

  off(event, callback) {
    if (!this.socket) return;

    if (callback) {
      // Remove specific callback
      this.socket.off(event, callback);
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        callbacks.delete(callback);
        if (callbacks.size === 0) {
          this.listeners.delete(event);
        }
      }
    } else {
      // Remove all callbacks for this event
      const callbacks = this.listeners.get(event);
      if (callbacks) {
        callbacks.forEach((cb) => this.socket.off(event, cb));
        this.listeners.delete(event);
      }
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
    console.log("📨 Emitting send_message:", data);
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

  // Group chat methods
  joinGroupRoom(groupId) {
    this.emit("join_group_room", groupId);
  }

  leaveGroupRoom(groupId) {
    this.emit("leave_group_room", groupId);
  }

  sendGroupMessage(data) {
    this.emit("send_group_message", data);
  }

  startTypingGroup(groupId) {
    this.emit("typing_start_group", { groupId });
  }

  stopTypingGroup(groupId) {
    this.emit("typing_stop_group", { groupId });
  }

  markGroupMessagesRead(groupId, messageIds) {
    this.emit("mark_group_messages_read", { groupId, messageIds });
  }
  onNotification(callback) {
    this.on("notification", callback);
  }

  offNotification(callback) {
    this.off("notification", callback);
  }
}

export default new SocketService();
