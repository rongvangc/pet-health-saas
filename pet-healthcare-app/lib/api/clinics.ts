/**
 * Clinics API endpoints
 */

import type { ApiResponse, Clinic, PaginatedResponse, Service } from '../types';
import apiClient from './client';

export const clinicsAPI = {
  /**
   * Search clinics
   */
  search: async (query?: string, location?: { lat: number; lng: number }): Promise<PaginatedResponse<Clinic>> => {
    return apiClient.get('/clinics', {
      params: { query, ...location },
    });
  },

  /**
   * Get clinic by ID
   */
  getById: async (id: string): Promise<ApiResponse<Clinic>> => {
    return apiClient.get(`/clinics/${id}`);
  },

  /**
   * Get clinic services
   */
  getServices: async (clinicId: string): Promise<ApiResponse<Service[]>> => {
    return apiClient.get(`/clinics/${clinicId}/services`);
  },

  /**
   * Get clinic staff (vets)
   */
  getStaff: async (clinicId: string): Promise<ApiResponse<any[]>> => {
    return apiClient.get(`/clinics/${clinicId}/staff`);
  },
};

export default clinicsAPI;
