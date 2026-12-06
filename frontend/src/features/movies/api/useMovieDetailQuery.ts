/**
 * Query API Detail Film VoD (useMovieDetailQuery)
 * Mengambil informasi lengkap sebuah film berdasarkan ID atau slug dari server.
 */

// Hook TanStack Query untuk fetching detail film dengan placeholder data sebelumnya
import { useQuery, keepPreviousData, type UseQueryResult } from '@tanstack/react-query';
// Klien HTTP Axios terkonfigurasi untuk komunikasi ke backend API
import apiClient from '@/lib/api-client';
// Tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Tipe data detail film lengkap
import type { MovieDetail } from '../types';

// Kunci cache dasar TanStack Query untuk detail film
export const MOVIE_DETAIL_QUERY_KEY = ['movies', 'detail'] as const;

// Fungsi pengambil detail film berdasarkan ID numerik atau slug string
export async function fetchMovieDetail(
  idOrSlug: string | number,
  signal?: AbortSignal
): Promise<MovieDetail> {
  const response = await apiClient.get<ApiResponse<MovieDetail>>(`/movies/${idOrSlug}`, {
    signal,
  });
  return response.data.data;
}

// Ekspor hook React Query untuk mengambil dan meng-cache detail film tertentu
export function useMovieDetailQuery(
  idOrSlug: string | number | undefined,
  enabled = true
): UseQueryResult<MovieDetail, Error> {
  return useQuery({
    queryKey: [...MOVIE_DETAIL_QUERY_KEY, idOrSlug],
    queryFn: ({ signal }) => fetchMovieDetail(idOrSlug!, signal),
    enabled: enabled && Boolean(idOrSlug),
    staleTime: 2 * 60 * 1000,
    placeholderData: keepPreviousData,
    retry: 1,
  });
}
