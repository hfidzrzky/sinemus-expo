/**
 * API Mutation Hook untuk mengirim ulang notifikasi e-tiket atau bukti transaksi pesanan ke pelanggan.
 */

// Impor useMutation dan useQueryClient dari TanStack Query untuk mutasi dan invalidasi cache
import { useMutation, useQueryClient } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe payload pilihan kanal dan respons pengiriman ulang notifikasi
import type { ResendNotificationPayload, ResendNotificationResponse } from '../types';
// Impor query key daftar dan detail pesanan untuk penyegaran log audit order
import { ADMIN_ORDERS_QUERY_KEY } from './useAdminOrdersQuery';

/** Argumen mutasi pengiriman ulang notifikasi transaksi pesanan. */
export interface ResendNotificationArgs {
  orderId: string;
  payload?: ResendNotificationPayload;
}

/** Mutation hook untuk memicu pengiriman ulang notifikasi email/WhatsApp atas suatu Order ID. */
export function useResendOrderNotificationMutation() {
  const queryClient = useQueryClient();

  return useMutation<ResendNotificationResponse, Error, ResendNotificationArgs>({
    mutationFn: async ({ orderId, payload = { channel: 'all' } }) => {
      const response = await apiClient.post<ApiResponse<ResendNotificationResponse>>(
        `/admin/orders/${encodeURIComponent(orderId)}/resend`,
        payload
      );
      return response.data.data;
    },
    onSuccess: (_, { orderId }) => {
      queryClient.invalidateQueries({ queryKey: [...ADMIN_ORDERS_QUERY_KEY, 'detail', orderId] });
      queryClient.invalidateQueries({ queryKey: ADMIN_ORDERS_QUERY_KEY });
    },
  });
}
