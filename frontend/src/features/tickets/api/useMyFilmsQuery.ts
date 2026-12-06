/**
 * Query API Daftar Film Sewa Pengguna (useMyFilmsQuery)
 * Mengambil daftar seluruh film VoD yang sedang aktif atau pernah disewa oleh pengguna terautentikasi.
 */

// Hook TanStack Query untuk fetching data daftar film sewa
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Klien HTTP Axios terkonfigurasi untuk komunikasi ke backend API
import apiClient from '@/lib/api-client';
// Tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Tipe data item film sewa milik pengguna
import type { MyFilmRentalItem } from '../types';

// Kunci cache TanStack Query untuk daftar film sewa pengguna
export const MY_FILMS_QUERY_KEY = ['user', 'films'] as const;

// Fungsi pengambil daftar film sewa pengguna dari endpoint GET /user/films
export async function fetchMyFilms(): Promise<MyFilmRentalItem[]> {
  const response = await apiClient.get<ApiResponse<MyFilmRentalItem[]>>('/user/films');
  return response.data.data;
}

// Ekspor hook React Query untuk mengambil dan meng-cache daftar film sewa pengguna
export function useMyFilmsQuery(enabled = true): UseQueryResult<MyFilmRentalItem[], Error> {
  return useQuery({
    queryKey: MY_FILMS_QUERY_KEY,
    queryFn: fetchMyFilms,
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}
