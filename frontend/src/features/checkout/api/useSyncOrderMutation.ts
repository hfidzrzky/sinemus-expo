/**
 * Berkas API dan TanStack Query mutation hook untuk memicu sinkronisasi status pembayaran
 * secara langsung (Server-to-Server) antara backend dan API Midtrans tanpa mempercayai input klien.
 */

// Impor hook useMutation dan tipe hasil mutasi dari TanStack Query
import { useMutation, type UseMutationResult } from '@tanstack/react-query';
// Impor instance Axios untuk komunikasi API backend
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons standar API
import type { ApiResponse } from '@/types/api';
// Impor tipe data respons status pembayaran
import type { PaymentStatusResponseData } from '../types';

// Antarmuka payload untuk permintaan sinkronisasi status pesanan
export interface SyncOrderPayload {
  order_id: string;
}

/**
 * Fungsi asinkron untuk memicu endpoint `/checkout/orders/{order_id}/sync`
 * agar backend memverifikasi status transaksi terbaru langsung ke server Midtrans.
 */
export async function syncOrder(payload: SyncOrderPayload): Promise<PaymentStatusResponseData> {
  // ZERO CLIENT TRUST: Request POST dikirim tanpa body manipulatif;
  // Backend secara independen memeriksa status transaksi langsung ke Midtrans API secara Server-to-Server.
  const response = await apiClient.post<ApiResponse<PaymentStatusResponseData>>(
    `/checkout/orders/${payload.order_id}/sync`
  );
  return response.data.data;
}

/**
 * Hook mutasi React Query untuk menjalankan sinkronisasi status pembayaran pesanan.
 */
export function useSyncOrderMutation(): UseMutationResult<
  PaymentStatusResponseData,
  Error,
  SyncOrderPayload
> {
  return useMutation({
    mutationFn: syncOrder,
  });
}
