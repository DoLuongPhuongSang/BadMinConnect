import api, { setAuthToken, clearAuthToken } from "./api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import socketService from "./socketService";
import {
  generateKeyPairOnDevice,
  storeUserKeys,
  getUserPrivateKey,
  getUserPublicKey,
  hasUserKeys,
  clearUserPrivateKey,
} from "../utils/crypto";

export const authService = {
  register: async (data) => {
    try {
      const { publicKey, privateKey } = generateKeyPairOnDevice();

      // Send registration with ONLY publicKey (privateKey stays on device)
      const response = await api.post("/api/auth/register", {
        ...data,
        publicKey  // Only public key sent to server
      });

      if (response.data.token) {
        await setAuthToken(response.data.token);
      }

      if (response.data.user) {
        const userId = response.data.user.id;
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
        await AsyncStorage.setItem("userId", userId);

        try {
          await storeUserKeys(userId, publicKey, privateKey, data.password);
          await AsyncStorage.setItem('@cachedPrivateKey', privateKey);
        } catch (cryptoError) {
          console.error("Failed to store keys:", cryptoError);
        }

        try {
          await socketService.connect();
        } catch (socketError) {
          console.error("Failed to reconnect socket:", socketError);
        }
      }

      return response.data;
    } catch (error) {
      console.error("Register error:", error.response?.data || error.message);
      throw error;
    }
  },

  login: async (data) => {
    try {
      // Send login request
      const response = await api.post("/api/auth/login", data);

      if (response.data.token) {
        await setAuthToken(response.data.token);
      }

      if (response.data.user) {
        const userId = response.data.user.id;
        await AsyncStorage.setItem("user", JSON.stringify(response.data.user));
        await AsyncStorage.setItem("userId", userId);

        try {
          const hasKeys = await hasUserKeys(userId);
          
          if (!hasKeys) {
            const { publicKey, privateKey } = generateKeyPairOnDevice();
            await storeUserKeys(userId, publicKey, privateKey, data.password);
            await AsyncStorage.setItem('@cachedPrivateKey', privateKey);
            await api.patch("/api/auth/update-public-key", { publicKey });
          } else {
            const privateKey = await getUserPrivateKey(userId, data.password);
            if (privateKey) {
              await AsyncStorage.setItem('@cachedPrivateKey', privateKey);
            }
          }
        } catch (cryptoError) {
          console.error("Failed to setup/retrieve encryption keys:", cryptoError);
        }

        try {
          await socketService.connect();
        } catch (socketError) {
          console.error("Failed to reconnect socket:", socketError);
        }
      }

      return response.data;
    } catch (error) {
      console.error("Login error:", error.response?.data || error.message);
      throw error;
    }
  },

  requestOTP: async (data) => {
    try {
      const response = await api.post("/api/auth/request-otp", data);  
      return response.data;
    } catch (error) {
      console.error("Request OTP error:", error.response?.data || error.message);
      throw error;
    }
  },

  verifyOTP: async (data) => {
    try {
      const response = await api.post("/api/auth/verify-otp", data);  
      return response.data;
    } catch (error) {
      console.error("Verify OTP error:", error.response?.data || error.message);
      throw error;
    }
  },

  resetPassword: async (data) => {
    try {
      const response = await api.post("/api/auth/reset-password", data);  
      return response.data;
    } catch (error) {
      console.error("Reset password error:", error.response?.data || error.message);
      throw error;
    }
  },

  logout: async () => {
    try {
      // Get userId before clearing storage
      const userId = await AsyncStorage.getItem("userId");
      
      await api.post("/api/auth/logout");
      socketService.disconnect();
      await clearAuthToken();
      
      await AsyncStorage.removeItem('@cachedPrivateKey');
      
      return { success: true };
    } catch (error) {
      console.error("Logout error:", error.response?.data || error.message);
      socketService.disconnect();
      await clearAuthToken();
      
      // Clear cached key even on error
      try {
        await AsyncStorage.removeItem('@cachedPrivateKey');
      } catch (clearError) {
        console.error("Failed to clear cached key:", clearError);
      }
      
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
      console.error("Get current user error:", error.response?.data || error.message);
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
      console.error("Refresh token error:", error.response?.data || error.message);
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
      console.error("Get local user error:", error);
      return null;
    }
  },
};

export default authService;