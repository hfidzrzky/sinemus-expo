/**
 * API Query Hook untuk mengambil detail lengkap profil pengguna beserta riwayat transaksi dan akses VoD aktif.
 */

// Impor useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe detail pengguna admin
import type { AdminUserDetail } from '../types';
// Impor query key utama pengguna admin agar invalidasi role/daftar terhubung
import { ADMIN_USERS_QUERY_KEY } from './useAdminUsersQuery';

/** Mengambil detail profil pengguna berdasarkan ID dari endpoint `/admin/users/:id`. */
export async function fetchAdminUserDetail(userId: number): Promise<AdminUserDetail> {
  const response = await apiClient.get<ApiResponse<AdminUserDetail>>(`/admin/users/${userId}`);
  return response.data.data;
}

/** Custom React Query hook untuk memuat detail pengguna ketika userId tersedia dan modal detail dibuka. */
export function useAdminUserDetailQuery(
  userId: number | null,
  enabled = true
): UseQueryResult<AdminUserDetail, Error> {
  return useQuery({
    queryKey: [...ADMIN_USERS_QUERY_KEY, 'detail', userId],
    queryFn: () => {
      if (!userId) throw new Error('User ID wajib disertakan.');
      return fetchAdminUserDetail(userId);
    },
    enabled: Boolean(userId) && enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}
