/**
 * API Mutation Hook untuk mengubah peran akses pengguna (`customer` <-> `super_admin`) pada panel Admin.
 */

// Impor useMutation dan useQueryClient dari TanStack Query untuk mutasi dan invalidasi cache
import { useMutation, useQueryClient } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe item pengguna dan payload pembaruan peran pengguna
import type { AdminUserListItem, UpdateUserRolePayload } from '../types';
// Impor query key utama pengguna admin agar daftar dan detail user ikut diperbarui
import { ADMIN_USERS_QUERY_KEY } from './useAdminUsersQuery';

/** Mutation hook untuk memperbarui peran pengguna berdasarkan ID dan menyegarkan cache daftar serta detail pengguna. */
export function useUpdateUserRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation<AdminUserListItem, Error, { id: number; payload: UpdateUserRolePayload }>({
    mutationFn: async ({ id, payload }) => {
      const response = await apiClient.put<ApiResponse<AdminUserListItem>>(
        `/admin/users/${id}/role`,
        payload
      );
      return response.data.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: [...ADMIN_USERS_QUERY_KEY, 'detail', id] });
      queryClient.invalidateQueries({ queryKey: ADMIN_USERS_QUERY_KEY });
    },
  });
}
