/**
 * Layer API untuk domain Banners.
 * Menyediakan fungsi fetcher dan hook TanStack Query untuk mengambil daftar hero banner aktif dari backend.
 */

// Mengimpor hook useQuery dan tipe hasilnya dari TanStack Query untuk manajemen server state
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Mengimpor instance klien HTTP terkonfigurasi untuk komunikasi ke backend API
import apiClient from '@/lib/api-client';
// Mengimpor tipe pembungkus respons standar API
import type { ApiResponse } from '@/types/api';
// Mengimpor tipe struktur item banner
import type { BannerItem } from '../types';

// Mengekspor kunci cache TanStack Query untuk daftar banner aktif
export const BANNERS_QUERY_KEY = ['banners', 'active'] as const;

// Mengekspor fungsi async untuk mengambil daftar banner aktif dari endpoint GET /banners
export async function fetchBanners(): Promise<BannerItem[]> {
  const response = await apiClient.get<ApiResponse<BannerItem[]>>('/banners');
  return response.data.data;
}

// Mengekspor custom query hook untuk memuat dan men-cache daftar banner aktif selama 5 menit
export function useBannersQuery(enabled = true): UseQueryResult<BannerItem[], Error> {
  return useQuery({
    queryKey: BANNERS_QUERY_KEY,
    queryFn: fetchBanners,
    enabled,
    staleTime: 5 * 60 * 1000, // 5 menit
    retry: 1,
  });
}
