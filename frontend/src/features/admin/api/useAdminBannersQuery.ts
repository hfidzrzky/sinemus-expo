/**
 * API Query Hook untuk mengambil daftar slide hero banner beranda pada panel Admin.
 */

// Impor useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk permintaan ke backend API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe item hero banner admin
import type { AdminBannerItem } from '../types';

/** Query key standar TanStack Query untuk daftar banner admin. */
export const ADMIN_BANNERS_QUERY_KEY = ['admin', 'banners', 'list'] as const;

/** Mengambil seluruh daftar slide hero banner dari endpoint `/admin/banners`. */
export async function fetchAdminBanners(): Promise<AdminBannerItem[]> {
  const response = await apiClient.get<ApiResponse<AdminBannerItem[]>>('/admin/banners');
  return response.data.data;
}

/** Custom React Query hook untuk membaca dan meng-cache daftar hero banner admin. */
export function useAdminBannersQuery(enabled = true): UseQueryResult<AdminBannerItem[], Error> {
  return useQuery({
    queryKey: ADMIN_BANNERS_QUERY_KEY,
    queryFn: fetchAdminBanners,
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}
