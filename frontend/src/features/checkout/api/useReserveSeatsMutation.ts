/**
 * Berkas API dan TanStack Query mutation hook untuk mengunci kursi atau kuota tiket sementara (15 menit)
 * dan memperoleh token transaksi Midtrans Snap beserta waktu server otoritatif.
 */

// Impor hook useMutation dan tipe hasil mutasi dari TanStack Query
import { useMutation, type UseMutationResult } from '@tanstack/react-query';
// Impor instance Axios untuk komunikasi API backend
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons standar API
import type { ApiResponse } from '@/types/api';
// Impor tipe payload dan data respons reservasi kursi
import type { ReserveSeatsPayload, ReserveSeatsResponseData } from '../types';

// Antarmuka gabungan hasil reservasi kursi dan stempel waktu server (SSOT)
export interface ReserveSeatsResult {
  data: ReserveSeatsResponseData;
  server_time: string;
}

/**
 * Fungsi asinkron untuk mengirim permintaan reservasi kursi ke endpoint `/bookings/reserve`.
 */
export async function reserveSeats(payload: ReserveSeatsPayload): Promise<ReserveSeatsResult> {
  const response = await apiClient.post<ApiResponse<ReserveSeatsResponseData>>(
    '/bookings/reserve',
    payload
  );
  // Kembalikan data transaksi dan server_time sebagai acuan timer hitung mundur
  return {
    data: response.data.data,
    server_time: response.data.server_time,
  };
}

/**
 * Hook mutasi React Query untuk mengeksekusi penguncian kursi dan pembuatan order checkout.
 */
export function useReserveSeatsMutation(): UseMutationResult<
  ReserveSeatsResult,
  Error,
  ReserveSeatsPayload
> {
  return useMutation({
    mutationFn: reserveSeats,
  });
}
