/**
 * API Query Hook untuk mengambil daftar katalog film VoD pada panel Admin.
 */

// Impor useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe respons paginasi API standar
import type { PaginatedApiResponse } from '@/types/api';
// Impor tipe item film VoD admin
import type { AdminMovieItem } from '../types';

/** Parameter filter pencarian, genre, dan paginasi untuk katalog film admin. */
export interface AdminMoviesQueryParams {
  search?: string;
  genre?: string;
  page?: number;
  per_page?: number;
}

/** Prefix query key untuk cache daftar katalog film VoD admin. */
export const ADMIN_MOVIES_QUERY_KEY = ['admin', 'movies', 'list'] as const;

/** Mengambil daftar film VoD dari endpoint `/admin/movies` dengan dukungan pembatalan request (AbortSignal). */
export async function fetchAdminMovies(
  params?: AdminMoviesQueryParams,
  signal?: AbortSignal
): Promise<AdminMovieItem[]> {
  const response = await apiClient.get<PaginatedApiResponse<AdminMovieItem>>('/admin/movies', {
    params,
    signal,
  });
  return response.data.data;
}

/** Custom React Query hook untuk membaca daftar film VoD admin (mendukung parameter opsional atau flag enabled). */
export function useAdminMoviesQuery(
  paramsOrEnabled?: AdminMoviesQueryParams | boolean,
  enabledParam = true
): UseQueryResult<AdminMovieItem[], Error> {
  // Normalisasi overload parameter antara objek filter dan boolean enabled
  const params = typeof paramsOrEnabled === 'object' ? paramsOrEnabled : undefined;
  const enabled = typeof paramsOrEnabled === 'boolean' ? paramsOrEnabled : enabledParam;

  return useQuery({
    queryKey: [...ADMIN_MOVIES_QUERY_KEY, params],
    queryFn: ({ signal }) => fetchAdminMovies(params, signal),
    enabled,
    staleTime: 3 * 60 * 1000,
    retry: 1,
  });
}
