/**
 * Notifications API endpoints
 */

import type { ApiResponse } from "../types";
import apiClient from "./client";

export interface Notification {
  id: string;
  type:
    | "appointment"
    | "vaccination"
    | "result"
    | "promotion"
    | "system"
    | "general";
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  data?: {
    appointmentId?: string;
    petId?: string;
    recordId?: string;
    [key: string]: any;
  };
}

export const notificationsAPI = {
  /**
   * Get all notifications
   */
  getAll: async (): Promise<ApiResponse<Notification[]>> => {
    return apiClient.get("/notifications");
  },

  /**
   * Mark notification as read
   */
  markAsRead: async (id: string): Promise<ApiResponse<Notification>> => {
    return apiClient.patch(`/notifications/${id}/read`);
  },

  /**
   * Mark all notifications as read
   */
  markAllAsRead: async (): Promise<ApiResponse<void>> => {
    return apiClient.post("/notifications/read-all");
  },

  /**
   * Delete notification
   */
  delete: async (id: string): Promise<ApiResponse<void>> => {
    return apiClient.delete(`/notifications/${id}`);
  },

  /**
   * Clear all notifications
   */
  clearAll: async (): Promise<ApiResponse<void>> => {
    return apiClient.post("/notifications/clear-all");
  },

  /**
   * Get unread count
   */
  getUnreadCount: async (): Promise<ApiResponse<{ count: number }>> => {
    return apiClient.get("/notifications/unread-count");
  },
};

export default notificationsAPI;
