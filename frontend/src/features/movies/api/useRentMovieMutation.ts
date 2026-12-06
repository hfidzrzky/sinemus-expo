/**
 * Mutasi API Penyewaan Film VoD (useRentMovieMutation)
 * Menginisiasi transaksi sewa film ke server dan menginvalidasi cache detail serta daftar film pengguna.
 */

// Hook TanStack Query untuk mutasi data dan akses queryClient untuk invalidasi cache
import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';
// Klien HTTP Axios terkonfigurasi untuk komunikasi ke backend API
import apiClient from '@/lib/api-client';
// Tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Tipe payload permintaan sewa dan respons transaksi sewa film
import type { MovieRentalPayload, MovieRentalResponse } from '../types';
// Kunci query detail film untuk di-invalidate setelah transaksi sewa berhasil
import { MOVIE_DETAIL_QUERY_KEY } from './useMovieDetailQuery';

// Struktur variabel argumen yang dibutuhkan untuk mengeksekusi mutasi sewa film
export interface RentMovieVariables {
  movieId: number;
  payload?: MovieRentalPayload;
}

// Fungsi API untuk mengirim permintaan POST penyewaan film beserta kode voucher opsional
export async function rentMovie({
  movieId,
  payload,
}: RentMovieVariables): Promise<MovieRentalResponse> {
  const response = await apiClient.post<ApiResponse<MovieRentalResponse>>(
    `/movies/${movieId}/rent`,
    payload ?? {}
  );
  return response.data.data;
}

// Ekspor hook mutasi React Query untuk melakukan proses sewa film dan menyegarkan cache terkait
export function useRentMovieMutation(): UseMutationResult<
  MovieRentalResponse,
  Error,
  RentMovieVariables
> {
  // Ambil instance QueryClient aktif untuk invalidasi cache pasca-mutasi
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: rentMovie,
    onSuccess: (_data, variables) => {
      // Invalidate detail film & daftar film sewa user secara reaktif
      queryClient.invalidateQueries({ queryKey: MOVIE_DETAIL_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: [...MOVIE_DETAIL_QUERY_KEY, variables.movieId] });
      queryClient.invalidateQueries({ queryKey: ['user', 'films'] });
      queryClient.invalidateQueries({ queryKey: ['my-films'] });
    },
  });
}
