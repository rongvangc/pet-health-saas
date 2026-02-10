/**
 * Custom hooks for Appointment data fetching using React Query
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { appointmentsAPI } from '../api';
import type { AppointmentFilters, CreateAppointmentRequest, UpdateAppointmentRequest } from '../types';

// Query keys
export const appointmentKeys = {
  all: ['appointments'] as const,
  lists: () => [...appointmentKeys.all, 'list'] as const,
  list: (filters?: AppointmentFilters) => [...appointmentKeys.lists(), { filters }] as const,
  details: () => [...appointmentKeys.all, 'detail'] as const,
  detail: (id: string) => [...appointmentKeys.details(), id] as const,
  upcoming: () => [...appointmentKeys.all, 'upcoming'] as const,
  today: () => [...appointmentKeys.all, 'today'] as const,
  slots: (clinicId: string, date: string) => [...appointmentKeys.all, 'slots', clinicId, date] as const,
};

/**
 * Fetch appointments with filters
 */
export const useAppointments = (filters?: AppointmentFilters) => {
  return useQuery({
    queryKey: appointmentKeys.list(filters),
    queryFn: async () => {
      const response = await appointmentsAPI.getAll(filters);
      return response.data;
    },
  });
};

/**
 * Fetch single appointment by ID
 */
export const useAppointment = (id: string) => {
  return useQuery({
    queryKey: appointmentKeys.detail(id),
    queryFn: async () => {
      const response = await appointmentsAPI.getById(id);
      return response.data;
    },
    enabled: !!id,
  });
};

/**
 * Fetch upcoming appointments
 */
export const useUpcomingAppointments = (limit = 5) => {
  return useQuery({
    queryKey: appointmentKeys.upcoming(),
    queryFn: async () => {
      const response = await appointmentsAPI.getUpcoming(limit);
      return response.data;
    },
  });
};

/**
 * Fetch today's appointments (staff)
 */
export const useTodayAppointments = () => {
  return useQuery({
    queryKey: appointmentKeys.today(),
    queryFn: async () => {
      const response = await appointmentsAPI.getToday();
      return response.data;
    },
  });
};

/**
 * Fetch available time slots
 */
export const useAvailableSlots = (clinicId: string, date: string, duration?: number, vetId?: string) => {
  return useQuery({
    queryKey: appointmentKeys.slots(clinicId, date),
    queryFn: async () => {
      const response = await appointmentsAPI.getAvailableSlots(clinicId, date, duration, vetId);
      return response.data;
    },
    enabled: !!clinicId && !!date,
  });
};

/**
 * Create appointment
 */
export const useCreateAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAppointmentRequest) => appointmentsAPI.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.upcoming() });
    },
  });
};

/**
 * Update appointment
 */
export const useUpdateAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateAppointmentRequest }) => 
      appointmentsAPI.update(id, data),
    onSuccess: (response, variables) => {
      queryClient.setQueryData(appointmentKeys.detail(variables.id), response.data);
      queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
    },
  });
};

/**
 * Cancel appointment
 */
export const useCancelAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, reason }: { id: string; reason?: string }) => 
      appointmentsAPI.cancel(id, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.upcoming() });
    },
  });
};

/**
 * Reschedule appointment
 */
export const useRescheduleAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, newDateTime }: { id: string; newDateTime: string }) => 
      appointmentsAPI.reschedule(id, newDateTime),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.upcoming() });
    },
  });
};

/**
 * Check-in appointment (staff)
 */
export const useCheckInAppointment = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => appointmentsAPI.checkIn(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: appointmentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: appointmentKeys.today() });
    },
  });
};
