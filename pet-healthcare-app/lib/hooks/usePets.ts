/**
 * Custom hooks for Pet data fetching using React Query
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { petsAPI } from '../api';
import type { CreatePetRequest, Pet, UpdatePetRequest } from '../types';

// Query keys
export const petKeys = {
  all: ['pets'] as const,
  lists: () => [...petKeys.all, 'list'] as const,
  list: (filters: string) => [...petKeys.lists(), { filters }] as const,
  details: () => [...petKeys.all, 'detail'] as const,
  detail: (id: string) => [...petKeys.details(), id] as const,
  timeline: (id: string) => [...petKeys.all, 'timeline', id] as const,
};

/**
 * Fetch all pets
 */
export const usePets = () => {
  return useQuery({
    queryKey: petKeys.lists(),
    queryFn: async () => {
      const response = await petsAPI.getAll();
      return response.data;
    },
  });
};

/**
 * Fetch single pet by ID
 */
export const usePet = (id: string) => {
  return useQuery({
    queryKey: petKeys.detail(id),
    queryFn: async () => {
      const response = await petsAPI.getById(id);
      return response.data;
    },
    enabled: !!id,
  });
};

/**
 * Fetch pet timeline
 */
export const usePetTimeline = (id: string) => {
  return useQuery({
    queryKey: petKeys.timeline(id),
    queryFn: async () => {
      const response = await petsAPI.getTimeline(id);
      return response.data;
    },
    enabled: !!id,
  });
};

/**
 * Create new pet
 */
export const useCreatePet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePetRequest) => petsAPI.create(data),
    onSuccess: () => {
      // Invalidate and refetch pets list
      queryClient.invalidateQueries({ queryKey: petKeys.lists() });
    },
  });
};

/**
 * Update pet
 */
export const useUpdatePet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdatePetRequest }) => 
      petsAPI.update(id, data),
    onSuccess: (response, variables) => {
      // Update cache for this specific pet
      queryClient.setQueryData(petKeys.detail(variables.id), response.data);
      // Invalidate list
      queryClient.invalidateQueries({ queryKey: petKeys.lists() });
    },
  });
};

/**
 * Delete pet
 */
export const useDeletePet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => petsAPI.delete(id),
    onSuccess: () => {
      // Invalidate pets list
      queryClient.invalidateQueries({ queryKey: petKeys.lists() });
    },
  });
};

/**
 * Upload pet photo
 */
export const useUploadPetPhoto = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, imageUri }: { id: string; imageUri: string }) => 
      petsAPI.uploadPhoto(id, imageUri),
    onSuccess: (response, variables) => {
      // Update pet cache with new photo URL
      queryClient.setQueryData<Pet>(petKeys.detail(variables.id), (old) => {
        if (!old) return old;
        return { ...old, photoUrl: response.data.photoUrl };
      });
      // Invalidate list
      queryClient.invalidateQueries({ queryKey: petKeys.lists() });
    },
  });
};
