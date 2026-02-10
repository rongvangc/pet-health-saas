/**
 * Appointments API endpoints
 */

import type {
    ApiResponse,
    Appointment,
    AppointmentFilters,
    AvailableSlot,
    CreateAppointmentRequest,
    PaginatedResponse,
    UpdateAppointmentRequest,
} from "../types";
import apiClient from "./client";

export const appointmentsAPI = {
  /**
   * Get all appointments (with filters)
   */
  getAll: async (
    filters?: AppointmentFilters,
  ): Promise<PaginatedResponse<Appointment>> => {
    return apiClient.get("/appointments", { params: filters });
  },

  /**
   * Get appointment by ID
   */
  getById: async (id: string): Promise<ApiResponse<Appointment>> => {
    return apiClient.get(`/appointments/${id}`);
  },

  /**
   * Create new appointment
   */
  create: async (
    data: CreateAppointmentRequest,
  ): Promise<ApiResponse<Appointment>> => {
    return apiClient.post("/appointments", data);
  },

  /**
   * Update appointment
   */
  update: async (
    id: string,
    data: UpdateAppointmentRequest,
  ): Promise<ApiResponse<Appointment>> => {
    return apiClient.patch(`/appointments/${id}`, data);
  },

  /**
   * Cancel appointment
   */
  cancel: async (
    id: string,
    reason?: string,
  ): Promise<ApiResponse<Appointment>> => {
    return apiClient.post(`/appointments/${id}/cancel`, { reason });
  },

  /**
   * Reschedule appointment
   */
  reschedule: async (
    id: string,
    newDateTime: string,
  ): Promise<ApiResponse<Appointment>> => {
    return apiClient.post(`/appointments/${id}/reschedule`, {
      scheduledAt: newDateTime,
    });
  },

  /**
   * Check-in appointment (staff)
   */
  checkIn: async (id: string): Promise<ApiResponse<Appointment>> => {
    return apiClient.post(`/appointments/${id}/check-in`);
  },

  /**
   * Complete appointment (staff)
   */
  complete: async (id: string): Promise<ApiResponse<Appointment>> => {
    return apiClient.post(`/appointments/${id}/complete`);
  },

  /**
   * Get available time slots
   */
  getAvailableSlots: async (
    clinicId: string,
    date: string,
    duration?: number,
    vetId?: string,
  ): Promise<ApiResponse<AvailableSlot[]>> => {
    return apiClient.get("/appointments/available-slots", {
      params: { clinicId, date, duration, vetId },
    });
  },

  /**
   * Get upcoming appointments
   */
  getUpcoming: async (limit = 5): Promise<ApiResponse<Appointment[]>> => {
    return apiClient.get("/appointments/upcoming", { params: { limit } });
  },

  /**
   * Get today's appointments (staff)
   */
  getToday: async (): Promise<ApiResponse<Appointment[]>> => {
    return apiClient.get("/appointments/today");
  },
};

export default appointmentsAPI;
