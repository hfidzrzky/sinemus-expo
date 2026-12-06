/**
 * Query API Daftar Film VoD (useMoviesQuery)
 * Mengambil daftar katalog film Video-on-Demand dari server beserta dukungan filter dan paginasi.
 */

// Hook TanStack Query untuk fetching data daftar film dengan placeholder data sebelumnya
import { useQuery, keepPreviousData, type UseQueryResult } from '@tanstack/react-query';
// Klien HTTP Axios terkonfigurasi untuk komunikasi ke backend API
import apiClient from '@/lib/api-client';
// Tipe pembungkus respons API terpaginasi standar
import type { PaginatedApiResponse } from '@/types/api';
// Tipe ringkasan film dan parameter filter katalog film
import type { MovieSummary, MovieFilterParams } from '../types';

// Kunci cache dasar TanStack Query untuk daftar film
export const MOVIES_QUERY_KEY = ['movies', 'list'] as const;

// Fungsi pengambil data daftar film dari endpoint GET /movies dengan dukungan AbortSignal
export async function fetchMovies(
  params?: MovieFilterParams,
  signal?: AbortSignal
): Promise<MovieSummary[]> {
  // Susun parameter query hanya untuk filter yang bernilai valid
  const queryParams: Record<string, string | number | boolean> = {};

  if (params?.genre) {
    queryParams.genre = params.genre;
  }
  if (params?.search?.trim()) {
    queryParams.search = params.search.trim();
  }
  if (params?.featured !== undefined) {
    queryParams.featured = params.featured;
  }
  if (params?.page) {
    queryParams.page = params.page;
  }
  if (params?.per_page) {
    queryParams.per_page = params.per_page;
  }

  // Kirim permintaan GET ke endpoint katalog film dan kembalikan array data ringkasan film
  const response = await apiClient.get<PaginatedApiResponse<MovieSummary>>('/movies', {
    params: queryParams,
    signal,
  });
  return response.data.data;
}

// Ekspor hook React Query untuk mengambil dan meng-cache katalog film berdasarkan parameter filter
export function useMoviesQuery(
  params?: MovieFilterParams,
  enabled = true
): UseQueryResult<MovieSummary[], Error> {
  return useQuery({
    queryKey: [...MOVIES_QUERY_KEY, params],
    queryFn: ({ signal }) => fetchMovies(params, signal),
    enabled,
    staleTime: 60 * 1000,
    placeholderData: keepPreviousData,
    retry: 1,
  });
}
