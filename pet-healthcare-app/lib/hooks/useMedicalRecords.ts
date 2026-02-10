/**
 * Custom hooks for Medical Records using React Query
 */

import { useQuery } from "@tanstack/react-query";
import { medicalRecordsAPI } from "../api";

// Query keys
export const medicalRecordKeys = {
  all: ["medicalRecords"] as const,
  lists: () => [...medicalRecordKeys.all, "list"] as const,
  byPet: (petId: string) => [...medicalRecordKeys.lists(), { petId }] as const,
  detail: (id: string) => [...medicalRecordKeys.all, "detail", id] as const,
};

/**
 * Fetch medical records by pet ID
 */
export const useMedicalRecords = (petId?: string) => {
  return useQuery({
    queryKey: petId
      ? medicalRecordKeys.byPet(petId)
      : medicalRecordKeys.lists(),
    queryFn: async () => {
      if (petId) {
        const response = await medicalRecordsAPI.getByPetId(petId);
        return response.data;
      }
      // For now, return empty array if no petId
      return [];
    },
    enabled: !!petId,
  });
};

/**
 * Fetch all medical records for a user
 */
export const useAllMedicalRecords = () => {
  return useQuery({
    queryKey: medicalRecordKeys.lists(),
    queryFn: async () => {
      // This endpoint may not exist yet, depends on backend
      const response = await medicalRecordsAPI.getByPetId("");
      return response.data || [];
    },
  });
};

/**
 * Fetch single medical record by ID
 */
export const useMedicalRecord = (id: string) => {
  return useQuery({
    queryKey: medicalRecordKeys.detail(id),
    queryFn: async () => {
      const response = await medicalRecordsAPI.getById(id);
      return response.data;
    },
    enabled: !!id,
  });
};
