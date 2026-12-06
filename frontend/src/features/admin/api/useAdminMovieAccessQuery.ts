/**
 * API Query Hook untuk mengambil daftar hak akses sewa film VoD (movie access / entitlement) pada panel Admin.
 */

// Impor useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe respons paginasi API standar
import type { PaginatedApiResponse } from '@/types/api';
// Impor tipe item entitlement, hasil terstruktur, dan metadata ringkasan akses film
import type { AdminMovieAccessItem, AdminMovieAccessResult, MovieAccessMeta } from '../types';

/** Parameter query filter dan paginasi untuk endpoint daftar hak akses film admin. */
export interface AdminMovieAccessQueryParams {
  search?: string;
  status?: string;
  movie_id?: number;
  page?: number;
  per_page?: number;
}

/** Prefix query key untuk cache daftar hak akses film admin. */
export const ADMIN_MOVIE_ACCESS_QUERY_KEY = ['admin', 'movie-access', 'list'] as const;

/** Mengambil daftar hak akses sewa film beserta metadata paginasi, ringkasan status, dan waktu server. */
export async function fetchAdminMovieAccess(
  params?: AdminMovieAccessQueryParams,
  signal?: AbortSignal
): Promise<AdminMovieAccessResult> {
  // Susun parameter query yang diisi untuk dikirim ke backend
  const queryParams: Record<string, string | number> = {};

  if (params?.search?.trim()) {
    queryParams.search = params.search.trim();
  }
  if (params?.status && params.status !== 'all') {
    queryParams.status = params.status;
  }
  if (params?.movie_id) {
    queryParams.movie_id = params.movie_id;
  }
  if (params?.page) {
    queryParams.page = params.page;
  }
  if (params?.per_page) {
    queryParams.per_page = params.per_page;
  }

  const response = await apiClient.get<PaginatedApiResponse<AdminMovieAccessItem, MovieAccessMeta>>(
    '/admin/movie-access',
    {
      params: queryParams,
      signal,
    }
  );

  // Kembalikan item, fallback metadata paginasi yang aman, dan server_time untuk kalkulasi sisa durasi
  return {
    items: response.data.data ?? [],
    meta: response.data.meta ?? {
      current_page: 1,
      from: 0,
      last_page: 1,
      per_page: params?.per_page || 20,
      to: 0,
      total: 0,
    },
    server_time: response.data.server_time,
  };
}

/** Custom React Query hook untuk daftar hak akses film (mendukung overload argumen params atau boolean enabled). */
export function useAdminMovieAccessQuery(
  paramsOrEnabled?: AdminMovieAccessQueryParams | boolean,
  enabledParam = true
): UseQueryResult<AdminMovieAccessResult, Error> {
  // Pisahkan argumen pertama yang bisa berupa objek filter atau boolean enabled
  const params = typeof paramsOrEnabled === 'object' ? paramsOrEnabled : undefined;
  const enabled = typeof paramsOrEnabled === 'boolean' ? paramsOrEnabled : enabledParam;

  return useQuery({
    queryKey: [...ADMIN_MOVIE_ACCESS_QUERY_KEY, params],
    queryFn: ({ signal }) => fetchAdminMovieAccess(params, signal),
    enabled,
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });
}
