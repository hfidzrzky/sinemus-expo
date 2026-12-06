/**
 * Berkas API dan TanStack Query mutation hook untuk membatalkan pesanan yang masih tertunda
 * serta menginvalidasi cache denah kursi dan tiket pengguna agar kursi langsung tersedia kembali.
 */

// Impor hook mutasi, pengakses QueryClient, dan tipe hasil mutasi dari TanStack Query
import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';
// Impor instance Axios untuk komunikasi API backend
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons standar API
import type { ApiResponse } from '@/types/api';
// Impor tipe respons status pembayaran
import type { PaymentStatusResponseData } from '../types';
// Impor kunci cache denah kursi dari gateway publik domain events
import { SCHEDULE_SEATS_QUERY_KEY } from '@/features/events';

// Antarmuka payload untuk permintaan pembatalan pesanan
export interface CancelOrderPayload {
  order_id: string;
}

/**
 * Fungsi asinkron untuk mengirim permintaan pembatalan pesanan ke endpoint `/checkout/orders/{order_id}/cancel`.
 */
export async function cancelOrder(payload: CancelOrderPayload): Promise<PaymentStatusResponseData> {
  const response = await apiClient.post<ApiResponse<PaymentStatusResponseData>>(
    `/checkout/orders/${payload.order_id}/cancel`
  );
  return response.data.data;
}

/**
 * Hook mutasi React Query untuk membatalkan pesanan dan membersihkan cache terkait kursi serta tiket.
 */
export function useCancelOrderMutation(): UseMutationResult<
  PaymentStatusResponseData,
  Error,
  CancelOrderPayload
> {
  // Akses instance QueryClient untuk menginvalidasi cache setelah pembatalan berhasil
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cancelOrder,
    onSuccess: () => {
      // Bebaskan cache denah kursi dan daftar tiket pengguna secara reaktif
      queryClient.invalidateQueries({ queryKey: SCHEDULE_SEATS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      queryClient.invalidateQueries({ queryKey: ['user', 'tickets'] });
      queryClient.invalidateQueries({ queryKey: ['user-tickets'] });
    },
  });
}
