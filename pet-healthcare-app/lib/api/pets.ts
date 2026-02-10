/**
 * Pets API endpoints
 */

import type {
    ApiResponse,
    CreatePetRequest,
    PaginatedResponse,
    Pet,
    TimelineEvent,
    UpdatePetRequest,
} from "../types";
import apiClient from "./client";

export const petsAPI = {
  /**
   * Get all pets for current user
   */
  getAll: async (): Promise<ApiResponse<Pet[]>> => {
    return apiClient.get("/pets");
  },

  /**
   * Get pet by ID
   */
  getById: async (id: string): Promise<ApiResponse<Pet>> => {
    return apiClient.get(`/pets/${id}`);
  },

  /**
   * Create new pet
   */
  create: async (data: CreatePetRequest): Promise<ApiResponse<Pet>> => {
    return apiClient.post("/pets", data);
  },

  /**
   * Update pet
   */
  update: async (
    id: string,
    data: UpdatePetRequest,
  ): Promise<ApiResponse<Pet>> => {
    return apiClient.patch(`/pets/${id}`, data);
  },

  /**
   * Delete pet (soft delete)
   */
  delete: async (id: string): Promise<ApiResponse<void>> => {
    return apiClient.delete(`/pets/${id}`);
  },

  /**
   * Get pet medical timeline
   */
  getTimeline: async (id: string): Promise<ApiResponse<TimelineEvent[]>> => {
    return apiClient.get(`/pets/${id}/timeline`);
  },

  /**
   * Upload pet photo
   */
  uploadPhoto: async (
    id: string,
    imageUri: string,
  ): Promise<ApiResponse<{ photoUrl: string }>> => {
    const formData = new FormData();

    // Extract file info from URI
    const uriParts = imageUri.split(".");
    const fileType = uriParts[uriParts.length - 1];

    formData.append("photo", {
      uri: imageUri,
      name: `pet-${id}.${fileType}`,
      type: `image/${fileType}`,
    } as any);

    return apiClient.post(`/pets/${id}/photos`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
  },

  /**
   * Search pets (for staff)
   */
  search: async (
    query: string,
    filters?: { species?: string; clinicId?: string },
  ): Promise<PaginatedResponse<Pet>> => {
    return apiClient.get("/pets/search", {
      params: { query, ...filters },
    });
  },
};

export default petsAPI;
