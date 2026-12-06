/**
 * API Query Hook untuk mengambil detail lengkap satu film VoD pada panel Admin.
 */

// Impor useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe data film VoD admin
import type { AdminMovieItem } from '../types';

/** Prefix query key untuk cache detail film VoD admin. */
export const ADMIN_MOVIE_DETAIL_QUERY_KEY = ['admin', 'movies', 'detail'] as const;

/** Mengambil detail satu film VoD berdasarkan ID film dari endpoint `/admin/movies/:id`. */
export async function fetchAdminMovieDetail(id: number): Promise<AdminMovieItem> {
  const response = await apiClient.get<ApiResponse<AdminMovieItem>>(`/admin/movies/${id}`);
  return response.data.data;
}

/** Custom React Query hook untuk memuat detail film VoD tertentu ketika ID valid dan query diaktifkan. */
export function useAdminMovieDetailQuery(
  id?: number,
  enabled = true
): UseQueryResult<AdminMovieItem, Error> {
  return useQuery({
    queryKey: [...ADMIN_MOVIE_DETAIL_QUERY_KEY, id],
    queryFn: () => {
      if (!id) throw new Error('ID Film tidak valid');
      return fetchAdminMovieDetail(id);
    },
    enabled: Boolean(id && enabled),
    staleTime: 3 * 60 * 1000,
    retry: 1,
  });
}
