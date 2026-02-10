/**
 * Medical Records API endpoints
 */

import type { ApiResponse, MedicalRecord } from '../types';
import apiClient from './client';

export const medicalRecordsAPI = {
  /**
   * Get medical record by ID
   */
  getById: async (id: string): Promise<ApiResponse<MedicalRecord>> => {
    return apiClient.get(`/medical-records/${id}`);
  },

  /**
   * Get medical records for a pet
   */
  getByPetId: async (petId: string): Promise<ApiResponse<MedicalRecord[]>> => {
    return apiClient.get(`/medical-records`, { params: { petId } });
  },

  /**
   * Create medical record (staff only)
   */
  create: async (data: Partial<MedicalRecord>): Promise<ApiResponse<MedicalRecord>> => {
    return apiClient.post('/medical-records', data);
  },

  /**
   * Update medical record (staff only)
   */
  update: async (id: string, data: Partial<MedicalRecord>): Promise<ApiResponse<MedicalRecord>> => {
    return apiClient.patch(`/medical-records/${id}`, data);
  },

  /**
   * Download PDF of medical record
   */
  downloadPDF: async (id: string): Promise<Blob> => {
    return apiClient.get(`/medical-records/${id}/pdf`, {
      responseType: 'blob',
    });
  },

  /**
   * Upload attachment to medical record
   */
  uploadAttachment: async (recordId: string, file: any): Promise<ApiResponse<{ fileUrl: string }>> => {
    const formData = new FormData();
    formData.append('file', file);

    return apiClient.post(`/medical-records/${recordId}/attachments`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

export default medicalRecordsAPI;
