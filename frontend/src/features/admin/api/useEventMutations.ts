/**
 * API Mutation Hooks untuk manajemen Event pemutaran bioskop, jadwal penayangan, dan generator denah kursi pada panel Admin.
 */

// Impor useMutation dan useQueryClient dari TanStack Query untuk eksekusi mutasi dan invalidasi cache
import { useMutation, useQueryClient } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe entitas event serta payload pembuatan/pembaruan event, jadwal, dan peta kursi
import type {
  AdminEventItem,
  CreateEventPayload,
  UpdateEventPayload,
  CreateSchedulePayload,
  GenerateSeatMapPayload,
} from '../types';
// Impor query key daftar event untuk menyegarkan daftar setelah mutasi
import { ADMIN_EVENTS_QUERY_KEY } from './useAdminEventsQuery';
// Impor query key detail event untuk menyegarkan detail event terkait setelah mutasi
import { ADMIN_EVENT_DETAIL_QUERY_KEY } from './useAdminEventDetailQuery';

/** Mutation hook untuk membuat event pemutaran bioskop baru beserta venue dan jadwalnya. */
export function useCreateEventMutation() {
  const queryClient = useQueryClient();

  return useMutation<AdminEventItem, Error, CreateEventPayload>({
    mutationFn: async (payload) => {
      const response = await apiClient.post<ApiResponse<AdminEventItem>>('/admin/events', payload);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_EVENTS_QUERY_KEY });
    },
  });
}

/** Mutation hook untuk memperbarui data event yang ada dan menginvalidasi cache daftar serta detail event. */
export function useUpdateEventMutation(id?: number) {
  const queryClient = useQueryClient();

  return useMutation<AdminEventItem, Error, { id: number; data: UpdateEventPayload }>({
    mutationFn: async ({ id: eventId, data }) => {
      const response = await apiClient.put<ApiResponse<AdminEventItem>>(
        `/admin/events/${eventId}`,
        data
      );
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ADMIN_EVENTS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...ADMIN_EVENT_DETAIL_QUERY_KEY, variables.id] });
      if (id) {
        queryClient.invalidateQueries({ queryKey: [...ADMIN_EVENT_DETAIL_QUERY_KEY, id] });
      }
    },
  });
}

/** Mutation hook untuk menghapus event dari katalog admin berdasarkan ID. */
export function useDeleteEventMutation() {
  const queryClient = useQueryClient();

  return useMutation<{ id: number }, Error, number>({
    mutationFn: async (id) => {
      await apiClient.delete(`/admin/events/${id}`);
      return { id };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_EVENTS_QUERY_KEY });
    },
  });
}

/** Mutation hook untuk menambahkan slot jadwal penayangan baru ke event tertentu. */
export function useCreateScheduleMutation(eventId: number) {
  const queryClient = useQueryClient();

  return useMutation<unknown, Error, CreateSchedulePayload>({
    mutationFn: async (payload) => {
      const response = await apiClient.post(`/admin/events/${eventId}/schedules`, payload);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [...ADMIN_EVENT_DETAIL_QUERY_KEY, eventId] });
      queryClient.invalidateQueries({ queryKey: ADMIN_EVENTS_QUERY_KEY });
    },
  });
}

/** Mutation hook untuk men-generate struktur kursi studio pada suatu jadwal penayangan berdasarkan konfigurasi baris/kolom. */
export function useGenerateSeatMapMutation(scheduleId: number) {
  return useMutation<
    { schedule_id: number; generated_count: number },
    Error,
    GenerateSeatMapPayload
  >({
    mutationFn: async (payload) => {
      const response = await apiClient.post<
        ApiResponse<{ schedule_id: number; generated_count: number }>
      >(`/admin/schedules/${scheduleId}/seats/generate`, payload);
      return response.data.data;
    },
  });
}
