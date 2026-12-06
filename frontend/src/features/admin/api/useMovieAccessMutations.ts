/**
 * API Mutation Hooks untuk manajemen hak akses sewa film VoD manual (Grant & Revoke) pada panel Admin.
 */

// Impor useMutation dan useQueryClient dari TanStack Query untuk mutasi dan invalidasi cache
import { useMutation, useQueryClient } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe payload dan respons pemberian/pencabutan hak akses film
import type {
  GrantMovieAccessPayload,
  GrantMovieAccessResponse,
  RevokeMovieAccessPayload,
} from '../types';
// Impor query key daftar hak akses film untuk menyegarkan tabel setelah mutasi
import { ADMIN_MOVIE_ACCESS_QUERY_KEY } from './useAdminMovieAccessQuery';

/** Mutation hook untuk memberikan hak akses tonton film VoD secara manual kepada pengguna. */
export function useGrantMovieAccessMutation() {
  const queryClient = useQueryClient();

  return useMutation<GrantMovieAccessResponse, Error, GrantMovieAccessPayload>({
    mutationFn: async (payload) => {
      const response = await apiClient.post<ApiResponse<GrantMovieAccessResponse>>(
        '/admin/movie-access/grant',
        payload
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_MOVIE_ACCESS_QUERY_KEY });
    },
  });
}

/** Mutation hook untuk mencabut hak akses sewa film pengguna beserta alasan pencabutannya. */
export function useRevokeMovieAccessMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, { id: number; payload: RevokeMovieAccessPayload }>({
    mutationFn: async ({ id, payload }) => {
      await apiClient.post(`/admin/movie-access/${id}/revoke`, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_MOVIE_ACCESS_QUERY_KEY });
    },
  });
}
