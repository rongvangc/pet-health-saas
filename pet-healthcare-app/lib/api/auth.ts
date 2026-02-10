/**
 * Authentication API endpoints
 */

import type {
    ApiResponse,
    AuthTokens,
    LoginRequest,
    SignupRequest,
    User,
} from "../types";
import apiClient from "./client";

export const authAPI = {
  /**
   * Login user
   */
  login: async (
    data: LoginRequest,
  ): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> => {
    return apiClient.post("/auth/login", data);
  },

  /**
   * Signup new user
   */
  signup: async (
    data: SignupRequest,
  ): Promise<ApiResponse<{ user: User; tokens: AuthTokens }>> => {
    return apiClient.post("/auth/signup", data);
  },

  /**
   * Get current authenticated user
   */
  getCurrentUser: async (): Promise<ApiResponse<User>> => {
    return apiClient.get("/auth/me");
  },

  /**
   * Logout user
   */
  logout: async (): Promise<ApiResponse<void>> => {
    return apiClient.post("/auth/logout");
  },

  /**
   * Refresh access token
   */
  refreshToken: async (
    refreshToken: string,
  ): Promise<ApiResponse<AuthTokens>> => {
    return apiClient.post("/auth/refresh-token", { refreshToken });
  },

  /**
   * Request password reset
   */
  forgotPassword: async (email: string): Promise<ApiResponse<void>> => {
    return apiClient.post("/auth/forgot-password", { email });
  },

  /**
   * Reset password with token
   */
  resetPassword: async (
    token: string,
    newPassword: string,
  ): Promise<ApiResponse<void>> => {
    return apiClient.post("/auth/reset-password", { token, newPassword });
  },

  /**
   * Update user profile
   */
  updateProfile: async (data: Partial<User>): Promise<ApiResponse<User>> => {
    return apiClient.patch("/auth/profile", data);
  },

  /**
   * Change password
   */
  changePassword: async (
    currentPassword: string,
    newPassword: string,
  ): Promise<ApiResponse<void>> => {
    return apiClient.post("/auth/change-password", {
      currentPassword,
      newPassword,
    });
  },
};

export default authAPI;
