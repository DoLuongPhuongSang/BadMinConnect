// 🔐 Authentication Service - API calls for auth operations
// Handles login, register, logout, profile management

import { client } from './client';
import {
  LoginRequest,
  LoginResponse,
  RegisterRequest,
  RegisterResponse,
  User,
  ForgotPasswordRequest,
  ResetPasswordRequest,
} from '@/src/types/auth.types';

// Authentication endpoints
export const authEndpoints = {
  login: '/auth/login',
  register: '/auth/register',
  logout: '/auth/logout',
  refresh: '/auth/refresh',
  profile: '/auth/profile',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password',
  verifyEmail: '/auth/verify-email',
  changePassword: '/auth/change-password',
} as const;

export const authService = {
  /**
   * User login
   */
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await client.post<LoginResponse>(authEndpoints.login, credentials);
    return response.data;
  },

  /**
   * User registration
   */
  async register(userData: RegisterRequest): Promise<RegisterResponse> {
    const response = await client.post<RegisterResponse>(authEndpoints.register, userData);
    return response.data;
  },

  /**
   * User logout
   */
  async logout(): Promise<void> {
    await client.post(authEndpoints.logout);
  },

  /**
   * Get current user profile
   */
  async getProfile(): Promise<User> {
    const response = await client.get<User>(authEndpoints.profile);
    return response.data;
  },

  /**
   * Update user profile
   */
  async updateProfile(userData: Partial<User>): Promise<User> {
    const response = await client.put<User>(authEndpoints.profile, userData);
    return response.data;
  },

  /**
   * Refresh authentication token
   */
  async refreshToken(refreshToken: string): Promise<LoginResponse> {
    const response = await client.post<LoginResponse>(authEndpoints.refresh, {
      refreshToken,
    });
    return response.data;
  },

  /**
   * Request password reset
   */
  async forgotPassword(data: ForgotPasswordRequest): Promise<{ message: string }> {
    const response = await client.post<{ message: string }>(authEndpoints.forgotPassword, data);
    return response.data;
  },

  /**
   * Reset password with token
   */
  async resetPassword(data: ResetPasswordRequest): Promise<{ message: string }> {
    const response = await client.post<{ message: string }>(authEndpoints.resetPassword, data);
    return response.data;
  },

  /**
   * Verify email with token
   */
  async verifyEmail(token: string): Promise<{ message: string }> {
    const response = await client.post<{ message: string }>(authEndpoints.verifyEmail, { token });
    return response.data;
  },

  /**
   * Change password (authenticated user)
   */
  async changePassword(data: { currentPassword: string; newPassword: string }): Promise<{ message: string }> {
    const response = await client.post<{ message: string }>(authEndpoints.changePassword, data);
    return response.data;
  },

  /**
   * Check if email is available for registration
   */
  async checkEmailAvailability(email: string): Promise<{ available: boolean }> {
    const response = await client.get<{ available: boolean }>(`/auth/check-email?email=${encodeURIComponent(email)}`);
    return response.data;
  },

  /**
   * Upload profile avatar
   */
  async uploadAvatar(imageUri: string): Promise<{ avatarUrl: string }> {
    const formData = new FormData();

    // Create file object for React Native
    const file = {
      uri: imageUri,
      name: 'avatar.jpg',
      type: 'image/jpeg',
    };

    formData.append('avatar', file as any);

    const response = await client.post<{ avatarUrl: string }>('/auth/upload-avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  },

  /**
   * Delete account (GDPR compliance)
   */
  async deleteAccount(password: string): Promise<{ message: string }> {
    const response = await client.delete<{ message: string }>('/auth/account', {
      data: { password },
    });
    return response.data;
  },
};

// Export default
export default authService;
