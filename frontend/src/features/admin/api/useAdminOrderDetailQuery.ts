/**
 * API Query Hook untuk mengambil detail lengkap satu transaksi pesanan pada panel Admin.
 */

// Impor useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe detail transaksi pesanan admin
import type { AdminOrderDetail } from '../types';
// Impor query key utama daftar pesanan agar cache detail berada dalam hierarki yang sama
import { ADMIN_ORDERS_QUERY_KEY } from './useAdminOrdersQuery';

/** Mengambil detail satu transaksi pesanan (pembeli, item, finansial, dan log audit) berdasarkan Order ID. */
export async function fetchAdminOrderDetail(orderId: string): Promise<AdminOrderDetail> {
  const response = await apiClient.get<ApiResponse<AdminOrderDetail>>(
    `/admin/orders/${encodeURIComponent(orderId)}`
  );
  return response.data.data;
}

/** Custom React Query hook untuk memuat detail pesanan saat modal/drawer inspeksi order dibuka. */
export function useAdminOrderDetailQuery(
  orderId: string | null,
  enabled = true
): UseQueryResult<AdminOrderDetail, Error> {
  return useQuery({
    queryKey: [...ADMIN_ORDERS_QUERY_KEY, 'detail', orderId],
    queryFn: () => {
      if (!orderId) {
        throw new Error('Order ID wajib diisi untuk mengambil detail pesanan.');
      }
      return fetchAdminOrderDetail(orderId);
    },
    enabled: Boolean(orderId) && enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}
