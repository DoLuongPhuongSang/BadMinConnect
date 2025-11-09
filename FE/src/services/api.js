import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";

const API_BASE_URL = "http://10.192.247.85:3000/api";

// CREATE AXIOS INSTANCE
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000, // 15 giây
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// REQUEST INTERCEPTOR
api.interceptors.request.use(
  async (config) => {
    try {
      // Lấy token từ AsyncStorage
      const token = await AsyncStorage.getItem("token");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      // Log request (chỉ trong development)
      if (__DEV__) {
        console.log("API Request:", {
          method: config.method?.toUpperCase(),
          url: config.url,
          data: config.data,
          headers: config.headers,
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
// Xử lý response và error tự động

api.interceptors.response.use(
  (response) => {
    // Log response (chỉ trong development)
    if (__DEV__) {
      console.log("API Response:", {
        status: response.status,
        url: response.config.url,
        data: response.data,
      });
    }

    return response;
  },
  async (error) => {
    // Log error
    if (__DEV__) {
      console.error("API Error:", {
        status: error.response?.status,
        url: error.config?.url,
        message: error.response?.data?.message || error.message,
        data: error.response?.data,
      });
    }

    // Xử lý các lỗi phổ biến
    if (error.response) {
      const { status } = error.response;

      switch (status) {
        case 401:
          // Token hết hạn hoặc không hợp lệ
          console.log("Unauthorized - Clearing token");
          await AsyncStorage.removeItem("token");
          await AsyncStorage.removeItem("user");
          // TODO: Navigate to login screen
          break;

        case 403:
          // Không có quyền truy cập
          console.log("Forbidden - No permission");
          break;

        case 404:
          // Không tìm thấy resource
          console.log("Not Found");
          break;

        case 500:
          // Lỗi server
          console.log("Server Error");
          break;

        case 503:
          // Service không available
          console.log("Service Unavailable");
          break;

        default:
          console.log(`Error ${status}`);
      }
    } else if (error.request) {
      // Request được gửi nhưng không nhận được response
      console.error("Network Error - No response received");
      error.message =
        "Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.";
    } else {
      // Lỗi khác
      console.error("Error:", error.message);
    }

    return Promise.reject(error);
  }
);

// HELPER FUNCTIONS

// Set token cho các request tiếp theo
export const setAuthToken = async (token) => {
  if (token) {
    await AsyncStorage.setItem("token", token);
  } else {
    await AsyncStorage.removeItem("token");
  }
};

// Xóa token

export const clearAuthToken = async () => {
  await AsyncStorage.removeItem("token");
  await AsyncStorage.removeItem("user");
};

// Kiểm tra network status
export const checkNetworkStatus = async () => {
  try {
    const response = await api.get("/health");
    return response.status === 200;
  } catch (error) {
    return false;
  }
};

export default api;
