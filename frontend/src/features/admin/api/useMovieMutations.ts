/**
 * API Mutation Hooks untuk manajemen katalog Film VoD (Create, Update, Delete) pada panel Admin.
 */

// Impor useMutation dan useQueryClient dari TanStack Query untuk mutasi dan invalidasi cache
import { useMutation, useQueryClient } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe item film dan payload pembuatan/pembaruan film VoD
import type { AdminMovieItem, CreateMoviePayload, UpdateMoviePayload } from '../types';
// Impor query key daftar film admin untuk penyegaran katalog admin
import { ADMIN_MOVIES_QUERY_KEY } from './useAdminMoviesQuery';
// Impor query key detail film admin untuk penyegaran halaman/modal edit film
import { ADMIN_MOVIE_DETAIL_QUERY_KEY } from './useAdminMovieDetailQuery';

/** Mutation hook untuk menambahkan film VoD baru dan menyegarkan cache katalog admin serta publik. */
export function useCreateMovieMutation() {
  const queryClient = useQueryClient();

  return useMutation<AdminMovieItem, Error, CreateMoviePayload>({
    mutationFn: async (payload) => {
      const response = await apiClient.post<ApiResponse<AdminMovieItem>>('/admin/movies', payload);
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_MOVIES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['movies'] });
    },
  });
}

/** Mutation hook untuk memperbarui metadata, media, atau harga film VoD yang sudah ada. */
export function useUpdateMovieMutation(id?: number) {
  const queryClient = useQueryClient();

  return useMutation<AdminMovieItem, Error, { id: number; data: UpdateMoviePayload }>({
    mutationFn: async ({ id: movieId, data }) => {
      const response = await apiClient.put<ApiResponse<AdminMovieItem>>(
        `/admin/movies/${movieId}`,
        data
      );
      return response.data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ADMIN_MOVIES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['movies'] });
      queryClient.invalidateQueries({ queryKey: [...ADMIN_MOVIE_DETAIL_QUERY_KEY, variables.id] });
      if (id) {
        queryClient.invalidateQueries({ queryKey: [...ADMIN_MOVIE_DETAIL_QUERY_KEY, id] });
      }
    },
  });
}

/** Mutation hook untuk menghapus film VoD dari katalog berdasarkan ID dan menyinkronkan cache publik. */
export function useDeleteMovieMutation() {
  const queryClient = useQueryClient();

  return useMutation<{ id: number }, Error, number>({
    mutationFn: async (id) => {
      await apiClient.delete(`/admin/movies/${id}`);
      return { id };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_MOVIES_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['movies'] });
    },
  });
}
