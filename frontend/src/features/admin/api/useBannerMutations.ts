/**
 * API Mutation Hooks untuk manajemen Hero Banner beranda pada panel Admin.
 * Mencakup pembuatan banner baru, pembaruan banner, penghapusan, dan pengaturan ulang urutan prioritas.
 */

// Impor useMutation dan useQueryClient dari TanStack Query untuk mutasi dan invalidasi cache
import { useMutation, useQueryClient } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe item dan payload CRUD/reorder banner admin
import type {
  AdminBannerItem,
  CreateBannerPayload,
  UpdateBannerPayload,
  ReorderBannersPayload,
} from '../types';
// Impor query key daftar banner untuk memicu refresh data setelah mutasi berhasil
import { ADMIN_BANNERS_QUERY_KEY } from './useAdminBannersQuery';

/** Mutation hook untuk membuat slide hero banner baru dan menyegarkan daftar banner. */
export function useCreateBannerMutation() {
  const queryClient = useQueryClient();

  return useMutation<AdminBannerItem, Error, CreateBannerPayload>({
    mutationFn: async (payload) => {
      const response = await apiClient.post<ApiResponse<AdminBannerItem>>(
        '/admin/banners',
        payload
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_BANNERS_QUERY_KEY });
    },
  });
}

/** Mutation hook untuk memperbarui konfigurasi slide hero banner berdasarkan ID. */
export function useUpdateBannerMutation() {
  const queryClient = useQueryClient();

  return useMutation<AdminBannerItem, Error, { id: number; payload: UpdateBannerPayload }>({
    mutationFn: async ({ id, payload }) => {
      const response = await apiClient.put<ApiResponse<AdminBannerItem>>(
        `/admin/banners/${id}`,
        payload
      );
      return response.data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_BANNERS_QUERY_KEY });
    },
  });
}

/** Mutation hook untuk menghapus slide hero banner berdasarkan ID. */
export function useDeleteBannerMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, number>({
    mutationFn: async (id) => {
      await apiClient.delete(`/admin/banners/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_BANNERS_QUERY_KEY });
    },
  });
}

/** Mutation hook untuk menyimpan urutan prioritas baru dari daftar slide hero banner. */
export function useReorderBannersMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, Error, ReorderBannersPayload>({
    mutationFn: async (payload) => {
      await apiClient.post('/admin/banners/reorder', payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ADMIN_BANNERS_QUERY_KEY });
    },
  });
}
