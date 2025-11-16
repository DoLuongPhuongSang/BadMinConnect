// src/services/apiService.js
import api from "./api"; // instance axios đã tạo sẵn

// Gửi notification
export const sendNotification = async (userId, title, body) => {
  try {
    const res = await api.post("/notify", { userId, title, body });
    console.log("Notification API response:", res.data);
    return res.data;
  } catch (err) {
    console.error("Notification API error:", err);
  }
};
