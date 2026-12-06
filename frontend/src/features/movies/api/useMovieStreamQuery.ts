/**
 * Query API Sesi Streaming Film VoD (useMovieStreamQuery)
 * Mengambil manifest playback URL terenkripsi, token bertanda tangan, dan server_time untuk pemutaran film.
 */

// Hook TanStack Query untuk fetching sesi akses streaming film
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Klien HTTP Axios terkonfigurasi untuk komunikasi ke backend API
import apiClient from '@/lib/api-client';
// Tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Tipe respons akses streaming film termasuk playback_url dan signed_token
import type { MovieStreamAccess } from '../types';

// Fungsi pembentuk kunci cache TanStack Query per ID film untuk sesi streaming
export const MOVIE_STREAM_QUERY_KEY = (id: string | number) =>
  ['movies', 'stream', String(id)] as const;

// Fungsi pengambil sesi pemutaran film yang menyertakan server_time sebagai SSOT countdown sewa
export async function fetchMovieStreamAccess(id: string | number): Promise<MovieStreamAccess> {
  const response = await apiClient.get<ApiResponse<MovieStreamAccess>>(`/movies/${id}/stream`);
  return {
    ...response.data.data,
    server_time: response.data.server_time,
  };
}

// Ekspor hook React Query untuk memverifikasi hak tonton dan mengambil URL stream film
export function useMovieStreamQuery(
  id: string | number | undefined,
  enabled = true
): UseQueryResult<MovieStreamAccess, Error> {
  return useQuery({
    queryKey: MOVIE_STREAM_QUERY_KEY(id || ''),
    queryFn: () => fetchMovieStreamAccess(id!),
    enabled: Boolean(enabled && id),
    staleTime: 60 * 1000, // 1 menit (karena rental countdown dan token expiry)
    retry: false, // Fail fast agar 403 tidak di-retry berulang kali
  });
}
