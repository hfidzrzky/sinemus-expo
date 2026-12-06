/**
 * Layer API untuk mengambil data pengguna yang sedang login.
 * Menyediakan query key, fungsi fetcher, dan hook TanStack Query untuk endpoint /auth/me.
 */

// Mengimpor hook useQuery dan tipe hasilnya dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Mengimpor instance klien HTTP terkonfigurasi untuk komunikasi ke backend API
import apiClient from '@/lib/api-client';
// Mengimpor tipe pembungkus respons standar API
import type { ApiResponse } from '@/types/api';
// Mengimpor tipe struktur data pengguna
import type { User } from '../types';

// Mengekspor kunci cache TanStack Query untuk profil pengguna aktif
export const CURRENT_USER_QUERY_KEY = ['auth', 'me'] as const;

// Mengekspor fungsi async untuk mengambil profil pengguna aktif dari endpoint GET /auth/me
export async function fetchCurrentUser(): Promise<User> {
  const response = await apiClient.get<ApiResponse<User>>('/auth/me');
  return response.data.data;
}

// Mengekspor custom query hook yang hanya aktif jika pengguna sudah terautentikasi
export function useCurrentUserQuery(enabled: boolean): UseQueryResult<User, Error> {
  return useQuery({
    queryKey: CURRENT_USER_QUERY_KEY,
    queryFn: fetchCurrentUser,
    enabled,
    staleTime: 5 * 60 * 1000, // 5 menit — data user jarang berubah
    gcTime: 10 * 60 * 1000, // pertahankan cache 10 menit setelah unmount
    retry: false,
    refetchOnWindowFocus: false,
  });
}
