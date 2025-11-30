import api, { setAuthToken, clearAuthToken } from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import socketService from "./socketService";
import {
  generateUserKey,
  storeUserKey,
  clearUserKey,
} from "../utils/crypto";

export const authService = {
  register: async (data) => {
    try {
      // Send registration WITHOUT userKey first
      const response = await api.post("/api/auth/register", data);

      if (response.data.token) {
        await setAuthToken(response.data.token);
      }

      if (response.data.user) {
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
        await AsyncStorage.setItem("userId", response.data.user.id);

        // E2EE: Generate userKey with REAL userId and store
        try {
          const userKey = generateUserKey(response.data.user.id, data.password);
          await storeUserKey(userKey);
          console.log("✅ E2EE: User encryption key generated and stored locally");

          // Update server with userKey (using REAL userId)
          await api.patch("/api/auth/update-key", { userKey });
          console.log("✅ E2EE: User encryption key updated on server");
        } catch (cryptoError) {
          console.error("⚠️ E2EE: Failed to setup encryption key:", cryptoError);
          // Don't fail registration if E2EE setup fails
        }

        // Reconnect socket with new token
        try {
          await socketService.connect();
          console.log("✅ Socket reconnected after registration");
        } catch (socketError) {
          console.error("⚠️ Failed to reconnect socket:", socketError);
        }
      }

      return response.data;
    } catch (error) {
      console.error("❌ Register error:", error.response?.data || error.message);
      throw error;
    }
  },

  login: async (data) => {
    try {
      // Send login request WITHOUT userKey first
      const response = await api.post("/api/auth/login", data);

      if (response.data.token) {
        await setAuthToken(response.data.token);
      }

      if (response.data.user) {
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
        await AsyncStorage.setItem("userId", response.data.user.id);

        // E2EE: Generate userKey with REAL userId and store
        try {
          const userKey = generateUserKey(response.data.user.id, data.password);
          await storeUserKey(userKey);
          console.log("✅ E2EE: User encryption key generated and stored locally");

          // Update server with userKey (using REAL userId)
          await api.patch("/api/auth/update-key", { userKey });
          console.log("✅ E2EE: User encryption key updated on server");
        } catch (cryptoError) {
          console.error("⚠️ E2EE: Failed to setup encryption key:", cryptoError);
          // Don't fail login if E2EE setup fails
        }

        // Reconnect socket with new token
        try {
          await socketService.connect();
          console.log("✅ Socket reconnected after login");
        } catch (socketError) {
          console.error("⚠️ Failed to reconnect socket:", socketError);
        }
      }

      return response.data;
    } catch (error) {
      console.error("❌ Login error:", error.response?.data || error.message);
      throw error;
    }
  },

  requestOTP: async (data) => {
    try {
      const response = await api.post("/api/auth/request-otp", data);  
      return response.data;
    } catch (error) {
      console.error("❌ Request OTP error:", error.response?.data || error.message);
      throw error;
    }
  },

  verifyOTP: async (data) => {
    try {
      const response = await api.post("/api/auth/verify-otp", data);  
      return response.data;
    } catch (error) {
      console.error("❌ Verify OTP error:", error.response?.data || error.message);
      throw error;
    }
  },

  resetPassword: async (data) => {
    try {
      const response = await api.post("/api/auth/reset-password", data);  
      return response.data;
    } catch (error) {
      console.error("❌ Reset password error:", error.response?.data || error.message);
      throw error;
    }
  },

  logout: async () => {
    try {
      await api.post("/api/auth/logout");
      socketService.disconnect();
      await clearAuthToken();
      await clearUserKey(); // Clear E2EE encryption key
      return { success: true };
    } catch (error) {
      console.error("❌ Logout error:", error.response?.data || error.message);
      socketService.disconnect();
      await clearAuthToken();
      await clearUserKey(); // Clear E2EE encryption key even on error
      throw error;
    }
  },

  getCurrentUser: async () => {
    try {
      const response = await api.get("/api/auth/me");  

      if (response.data.user) {
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
      }

      return response.data;
    } catch (error) {
      console.error("❌ Get current user error:", error.response?.data || error.message);
      throw error;
    }
  },

  refreshToken: async () => {
    try {
      const response = await api.post("/api/auth/refresh-token"); 

      if (response.data.token) {
        await setAuthToken(response.data.token);
      }

      return response.data;
    } catch (error) {
      console.error("❌ Refresh token error:", error.response?.data || error.message);
      await clearAuthToken();
      throw error;
    }
  },

  firebaseLogin: async (idToken) => {
    try {
      const response = await api.post("/api/auth/firebase/login", { idToken });  

      if (response.data.token) {
        await setAuthToken(response.data.token);
      }

      if (response.data.user) {
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
        await AsyncStorage.setItem("userId", response.data.user.id);
      }

      return response.data;
    } catch (error) {
      console.error("Firebase login error:", error.response?.data || error.message);
      throw error;
    }
  },

  linkFirebaseAccount: async (idToken) => {
    try {
      const response = await api.post("/api/auth/firebase/link", { idToken }); 

      if (response.data.user) {
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
      }

      return response.data;
    } catch (error) {
      console.error("Link Firebase account error:", error.response?.data || error.message);
      throw error;
    }
  },

  isAuthenticated: async () => {
    try {
      const token = await AsyncStorage.getItem("token");
      return !!token;
    } catch (error) {
      return false;
    }
  },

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