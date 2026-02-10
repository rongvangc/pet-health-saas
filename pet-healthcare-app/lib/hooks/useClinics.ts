/**
 * Custom hooks for Clinic data fetching using React Query
 */

import { useQuery } from "@tanstack/react-query";
import { clinicsAPI } from "../api";

// Query keys
export const clinicKeys = {
  all: ["clinics"] as const,
  lists: () => [...clinicKeys.all, "list"] as const,
  list: (filters: string) => [...clinicKeys.lists(), { filters }] as const,
  details: () => [...clinicKeys.all, "detail"] as const,
  detail: (id: string) => [...clinicKeys.details(), id] as const,
  services: (id: string) => [...clinicKeys.all, "services", id] as const,
  staff: (id: string) => [...clinicKeys.all, "staff", id] as const,
};

/**
 * Search clinics
 */
export const useClinics = (
  query?: string,
  location?: { lat: number; lng: number },
) => {
  return useQuery({
    queryKey: clinicKeys.list(query || ""),
    queryFn: async () => {
      const response = await clinicsAPI.search(query, location);
      return response.data;
    },
  });
};

/**
 * Fetch single clinic by ID
 */
export const useClinic = (id: string) => {
  return useQuery({
    queryKey: clinicKeys.detail(id),
    queryFn: async () => {
      const response = await clinicsAPI.getById(id);
      return response.data;
    },
    enabled: !!id,
  });
};

/**
 * Fetch clinic services
 */
export const useClinicServices = (clinicId: string) => {
  return useQuery({
    queryKey: clinicKeys.services(clinicId),
    queryFn: async () => {
      const response = await clinicsAPI.getServices(clinicId);
      return response.data;
    },
    enabled: !!clinicId,
  });
};

/**
 * Fetch clinic staff
 */
export const useClinicStaff = (clinicId: string) => {
  return useQuery({
    queryKey: clinicKeys.staff(clinicId),
    queryFn: async () => {
      const response = await clinicsAPI.getStaff(clinicId);
      return response.data;
    },
    enabled: !!clinicId,
  });
};

export default {
  useClinics,
  useClinic,
  useClinicServices,
  useClinicStaff,
};
