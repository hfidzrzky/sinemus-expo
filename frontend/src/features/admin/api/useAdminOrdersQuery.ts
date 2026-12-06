/**
 * API Query Hook untuk mengambil daftar riwayat transaksi pesanan beserta filter dan paginasi pada panel Admin.
 */

// Impor useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe respons paginasi dan metadata halaman API standar
import type { PaginatedApiResponse, PaginationMeta } from '@/types/api';
// Impor tipe item pesanan dan parameter filter pesanan admin
import type { AdminOrderItem, AdminOrdersFilterParams } from '../types';

/** Prefix query key utama untuk cache daftar dan detail pesanan admin. */
export const ADMIN_ORDERS_QUERY_KEY = ['admin', 'orders'] as const;

/** Struktur hasil query daftar pesanan admin beserta metadata paginasi. */
export interface AdminOrdersResult {
  orders: AdminOrderItem[];
  meta: PaginationMeta;
}

/** Mengambil daftar transaksi pesanan dari endpoint `/admin/orders` sesuai filter yang aktif. */
export async function fetchAdminOrders(
  params?: AdminOrdersFilterParams
): Promise<AdminOrdersResult> {
  // Bangun parameter query string hanya untuk filter yang dipilih
  const queryParams: Record<string, string | number> = {};

  if (params?.type && params.type !== 'all') {
    queryParams.type = params.type;
  }
  if (params?.status && params.status !== 'all') {
    queryParams.status = params.status;
  }
  if (params?.search?.trim()) {
    queryParams.search = params.search.trim();
  }
  if (params?.start_date?.trim()) {
    queryParams.start_date = params.start_date.trim();
  }
  if (params?.end_date?.trim()) {
    queryParams.end_date = params.end_date.trim();
  }
  if (params?.page) {
    queryParams.page = params.page;
  }
  if (params?.per_page) {
    queryParams.per_page = params.per_page;
  }

  const response = await apiClient.get<PaginatedApiResponse<AdminOrderItem>>('/admin/orders', {
    params: queryParams,
  });

  return {
    orders: response.data.data,
    meta: response.data.meta,
  };
}

/** Custom React Query hook untuk memuat daftar transaksi pesanan terpaginasi pada halaman audit order. */
export function useAdminOrdersQuery(
  params?: AdminOrdersFilterParams,
  enabled = true
): UseQueryResult<AdminOrdersResult, Error> {
  return useQuery({
    queryKey: [...ADMIN_ORDERS_QUERY_KEY, 'list', params],
    queryFn: () => fetchAdminOrders(params),
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}
