// 🌐 Axios HTTP Client - Centralized API communication
// Handles authentication, error handling, and request/response interceptors

import axios, { AxiosInstance, AxiosResponse, AxiosError } from 'axios';
import { store } from '@/src/store/store';
import { logout } from '@/src/store/slices/auth.slice';

// Environment variables (will be loaded from .env)
const API_BASE_URL = process.env.EXPO_PUBLIC_API_URL || 'https://api.badminconnect.com';
const API_TIMEOUT = 30000; // 30 seconds

// Create axios instance
export const client: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor - Add auth token
client.interceptors.request.use(
  (config) => {
    const state = store.getState();
    const token = state.auth.token;

    // Add authorization header if token exists
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Add device/platform info
    config.headers['X-Platform'] = 'mobile';
    config.headers['X-App-Version'] = '1.0.0';

    // Log requests in development
    if (__DEV__) {
      console.log('🚀 API Request:', {
        method: config.method?.toUpperCase(),
        url: config.url,
        data: config.data,
        headers: config.headers.Authorization ? '[AUTHENTICATED]' : '[NO AUTH]',
      });
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - Handle errors and token refresh
client.interceptors.response.use(
  (response: AxiosResponse) => {
    // Log successful responses in development
    if (__DEV__) {
      console.log('✅ API Response:', {
        status: response.status,
        url: response.config.url,
        data: response.data,
      });
    }

    return response;
  },
  (error: AxiosError) => {
    const originalRequest = error.config;

    // Log errors in development
    if (__DEV__) {
      console.error('❌ API Error:', {
        status: error.response?.status,
        url: error.config?.url,
        message: error.message,
        data: error.response?.data,
      });
    }

    // Handle specific error codes
    if (error.response?.status === 401) {
      // Unauthorized - Token expired or invalid
      console.warn('🔐 Token expired, logging out...');
      store.dispatch(logout());

      // Could implement token refresh logic here
      // For now, just logout the user
    } else if (error.response?.status === 403) {
      // Forbidden - User doesn't have permission
      console.warn('🚫 Access forbidden');
    } else if (error.response?.status === 404) {
      // Not found
      console.warn('🔍 Resource not found');
    } else if (error.response?.status >= 500) {
      // Server error
      console.error('💥 Server error');
    }

    // Handle network errors
    if (!error.response) {
      console.error('🌐 Network error - check internet connection');
    }

    // Return a standardized error format
    const apiError = {
      status: error.response?.status || 0,
      message: error.response?.data?.message || error.message || 'Unknown error',
      data: error.response?.data || null,
      url: error.config?.url || '',
    };

    return Promise.reject(apiError);
  }
);

// Utility functions for common API operations
export const apiUtils = {
  // Check if error is authentication related
  isAuthError: (error: any): boolean => {
    return error?.status === 401 || error?.status === 403;
  },

  // Check if error is network related
  isNetworkError: (error: any): boolean => {
    return !error?.response;
  },

  // Check if error is server related
  isServerError: (error: any): boolean => {
    return error?.status >= 500;
  },

  // Get user-friendly error message
  getErrorMessage: (error: any): string => {
    if (error?.message) {
      return error.message;
    }

    if (error?.status === 401) {
      return 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
    }

    if (error?.status === 403) {
      return 'Bạn không có quyền truy cập tính năng này.';
    }

    if (error?.status >= 500) {
      return 'Lỗi máy chủ. Vui lòng thử lại sau.';
    }

    if (!error?.response) {
      return 'Lỗi kết nối. Vui lòng kiểm tra internet.';
    }

    return 'Đã xảy ra lỗi. Vui lòng thử lại.';
  },

  // Create cancel token for request cancellation
  createCancelToken: () => {
    return axios.CancelToken.source();
  },
};

// Export default client
export default client;
