/**
 * Berkas API dan TanStack Query hook untuk memeriksa dan melakukan polling status pembayaran pesanan.
 */

// Impor hook useQuery beserta tipe hasil dan objek Query dari TanStack Query
import { useQuery, type UseQueryResult, type Query } from '@tanstack/react-query';
// Impor instance Axios untuk request API backend
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons standar API
import type { ApiResponse } from '@/types/api';
// Impor tipe data respons status pembayaran
import type { PaymentStatusResponseData } from '../types';

// Kunci dasar cache query untuk status pembayaran pesanan
export const PAYMENT_STATUS_QUERY_KEY = 'payment-status';

/**
 * Fungsi fetcher asinkron untuk mengambil status pembayaran terkini dari `/checkout/orders/{orderId}/status`.
 */
export async function fetchPaymentStatus(orderId: string): Promise<PaymentStatusResponseData> {
  const response = await apiClient.get<ApiResponse<PaymentStatusResponseData>>(
    `/checkout/orders/${orderId}/status`
  );
  return response.data.data;
}

/**
 * Hook React Query untuk memantau status pembayaran pesanan dengan dukungan interval polling dinamis.
 */
export function usePaymentStatusQuery(
  orderId: string | null,
  options?: {
    enabled?: boolean;
    refetchInterval?:
      | number
      | false
      | ((query: Query<PaymentStatusResponseData, Error>) => number | false | undefined);
  }
): UseQueryResult<PaymentStatusResponseData, Error> {
  return useQuery({
    queryKey: [PAYMENT_STATUS_QUERY_KEY, orderId],
    queryFn: () => {
      // Validasi defensif jika query dijalankan tanpa orderId
      if (!orderId) {
        throw new Error('Order ID is required to fetch payment status');
      }
      return fetchPaymentStatus(orderId);
    },
    enabled: Boolean(orderId) && (options?.enabled ?? true),
    refetchInterval: options?.refetchInterval,
  });
}
