import api, { setAuthToken, clearAuthToken } from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import socketService from "./socketService";

// ================================
// AUTH SERVICE
// ================================

export const authService = {
  /**
   * Đăng ký tài khoản mới
   * @param {Object} data - { username, email, password, phone, dateOfBirth, gender }
   * @returns {Promise<Object>} - { success, message, user }
   */
  register: async (data) => {
    try {
      const response = await api.post("/auth/register", data);

      if (response.data.token) {
        await setAuthToken(response.data.token);
      }

      if (response.data.user) {
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
        await AsyncStorage.setItem("userId", response.data.user.id);
      }

      return response.data;
    } catch (error) {
      console.error(
        "❌ Register error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Đăng nhập
   * @param {Object} data - { email, password }
   * @returns {Promise<Object>} - { success, token, user }
   */
  login: async (data) => {
    try {
      const response = await api.post("/auth/login", data);

      if (response.data.token) {
        await setAuthToken(response.data.token);
      }

      if (response.data.user) {
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
        await AsyncStorage.setItem("userId", response.data.user.id);
      }

      return response.data;
    } catch (error) {
      console.error("❌ Login error:", error.response?.data || error.message);
      throw error;
    }
  },

  /**
   * Yêu cầu OTP (Forgot Password - Step 1)
   * @param {Object} data - { email }
   * @returns {Promise<Object>} - { success, message }
   */
  requestOTP: async (data) => {
    try {
      const response = await api.post("/auth/request-otp", data);
      return response.data;
    } catch (error) {
      console.error(
        "❌ Request OTP error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Xác thực OTP (Forgot Password - Step 2)
   * @param {Object} data - { email, otp }
   * @returns {Promise<Object>} - { success, resetToken }
   */
  verifyOTP: async (data) => {
    try {
      const response = await api.post("/auth/verify-otp", data);
      return response.data;
    } catch (error) {
      console.error(
        "❌ Verify OTP error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Đặt lại mật khẩu (Forgot Password - Step 3)
   * @param {Object} data - { email, resetToken, newPassword }
   * @returns {Promise<Object>} - { success, message }
   */
  resetPassword: async (data) => {
    try {
      const response = await api.post("/auth/reset-password", data);
      return response.data;
    } catch (error) {
      console.error(
        "❌ Reset password error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Đăng xuất
   * @returns {Promise<Object>}
   */
  logout: async () => {
    try {
      await api.post("/auth/logout");

      socketService.disconnect();

      await clearAuthToken();

      return { success: true };
    } catch (error) {
      console.error("❌ Logout error:", error.response?.data || error.message);

      socketService.disconnect();
      await clearAuthToken();

      throw error;
    }
  },

  /**
   * Lấy thông tin user hiện tại
   * @returns {Promise<Object>} - { user }
   */
  getCurrentUser: async () => {
    try {
      const response = await api.get("/auth/me");

      // Update local user info
      if (response.data.user) {
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
      }

      return response.data;
    } catch (error) {
      console.error(
        "❌ Get current user error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Refresh token
   * @returns {Promise<Object>} - { token }
   */
  refreshToken: async () => {
    try {
      const response = await api.post("/auth/refresh-token");

      if (response.data.token) {
        await setAuthToken(response.data.token);
      }

      return response.data;
    } catch (error) {
      console.error(
        "❌ Refresh token error:",
        error.response?.data || error.message
      );
      await clearAuthToken();
      throw error;
    }
  },

  /**
   * Đăng nhập bằng Firebase (Google, Facebook)
   * @param {string} idToken - Firebase ID token
   * @returns {Promise<Object>} - { success, token, user, isNewUser }
   */
  firebaseLogin: async (idToken) => {
    try {
      const response = await api.post("/auth/firebase/login", { idToken });

      if (response.data.token) {
        await setAuthToken(response.data.token);
      }

      if (response.data.user) {
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
        await AsyncStorage.setItem("userId", response.data.user.id);
      }

      return response.data;
    } catch (error) {
      console.error(
        "Firebase login error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Liên kết tài khoản Firebase với tài khoản hiện tại
   * @param {string} idToken - Firebase ID token
   * @returns {Promise<Object>} - { success, user }
   */
  linkFirebaseAccount: async (idToken) => {
    try {
      const response = await api.post("/auth/firebase/link", { idToken });

      if (response.data.user) {
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
      }

      return response.data;
    } catch (error) {
      console.error(
        "Link Firebase account error:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  /**
   * Kiểm tra xem user đã đăng nhập chưa
   * @returns {Promise<boolean>}
   */
  isAuthenticated: async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      return !!token;
    } catch (error) {
      return false;
    }
  },

  /**
   * Lấy thông tin user từ local storage
   * @returns {Promise<Object|null>}
   */
  getLocalUser: async () => {
    try {
      const userString = await AsyncStorage.getItem("user");
      return userString ? JSON.parse(userString) : null;
    } catch (error) {
      console.error("❌ Get local user error:", error);
      return null;
    }
  },
};

export default authService;
