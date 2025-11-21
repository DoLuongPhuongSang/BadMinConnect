import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_BASE_URL } from "../config/api.config";

// ✅ Dùng config - BỎ /api ở đây
const api = axios.create({
  baseURL: API_BASE_URL,  // ← Không có /api
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// REQUEST INTERCEPTOR
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem("token");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      if (__DEV__) {
        console.log("📤 API Request:", {
          method: config.method?.toUpperCase(),
          url: config.url,
          fullURL: `${API_BASE_URL}${config.url}`,
        });
      }

      return config;
    } catch (error) {
      console.error("Request interceptor error:", error);
      return Promise.reject(error);
    }
  },
  (error) => {
    console.error("Request error:", error);
    return Promise.reject(error);
  }
);

// RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (response) => {
    if (__DEV__) {
      console.log("✅ API Response:", {
        status: response.status,
        url: response.config.url,
      });
    }
    return response;
  },
  async (error) => {
    if (__DEV__) {
      console.error("❌ API Error:", {
        status: error.response?.status,
        url: error.config?.url,
        message: error.response?.data?.message || error.message,
      });
    }

    if (error.response) {
      const { status } = error.response;

      switch (status) {
        case 401:
          console.log("Unauthorized - Clearing token");
          await AsyncStorage.removeItem("token");
          await AsyncStorage.removeItem("user");
          break;

        case 403:
          console.log("Forbidden - No permission");
          break;

        case 404:
          console.log("Not Found");
          break;

        case 500:
          console.log("Server Error");
          break;

        case 503:
          console.log("Service Unavailable");
          break;

        default:
          console.log(`Error ${status}`);
      }
    } else if (error.request) {
      console.error("Network Error - No response received");
      error.message =
        "Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.";
    } else {
      console.error("Error:", error.message);
    }

    return Promise.reject(error);
  }
);

// HELPER FUNCTIONS
export const setAuthToken = async (token) => {
  if (token) {
    await AsyncStorage.setItem("token", token);
  } else {
    await AsyncStorage.removeItem("token");
  }
};

export const clearAuthToken = async () => {
  await AsyncStorage.removeItem("token");
  await AsyncStorage.removeItem("user");
};

export const checkNetworkStatus = async () => {
  try {
    const response = await api.get("/api/health");  // ← Thêm /api vào route
    return response.status === 200;
  } catch (error) {
    return false;
  }
};

export default api;