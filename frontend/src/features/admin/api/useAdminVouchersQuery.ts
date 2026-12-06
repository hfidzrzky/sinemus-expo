/**
 * API Query Hook untuk mengambil daftar voucher dan promo diskon beserta filter pada panel Admin.
 */

// Impor useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe item voucher dan tipe jenis promo
import type { AdminVoucherItem, PromoType } from '../types';

/** Parameter filter untuk menyaring daftar voucher berdasarkan tipe promo, kata kunci, status, dan target item. */
export interface AdminVouchersFilters {
  promo_type?: PromoType | 'all';
  search?: string;
  status?: string;
  item_type?: string;
}

/** Query key dasar untuk cache daftar voucher promo admin. */
export const ADMIN_VOUCHERS_QUERY_KEY = ['admin', 'vouchers', 'list'] as const;

/** Mengambil daftar voucher promo dari endpoint `/admin/vouchers` sesuai parameter filter aktif. */
export async function fetchAdminVouchers(
  filters?: AdminVouchersFilters
): Promise<AdminVoucherItem[]> {
  // Petakan filter non-'all' menjadi query params HTTP
  const params: Record<string, string> = {};
  if (filters?.promo_type && filters.promo_type !== 'all') {
    params.promo_type = filters.promo_type;
  }
  if (filters?.search) {
    params.search = filters.search;
  }
  if (filters?.status && filters.status !== 'all') {
    params.status = filters.status;
  }
  if (filters?.item_type && filters.item_type !== 'all') {
    params.item_type = filters.item_type;
  }

  const response = await apiClient.get<ApiResponse<AdminVoucherItem[]>>('/admin/vouchers', {
    params,
  });
  return response.data.data;
}

/** Custom React Query hook untuk memuat daftar voucher admin (mendukung overload argumen filters atau boolean enabled). */
export function useAdminVouchersQuery(
  filtersOrEnabled?: AdminVouchersFilters | boolean,
  maybeEnabled = true
): UseQueryResult<AdminVoucherItem[], Error> {
  // Pisahkan parameter overload agar tetap kompatibel dengan pemanggilan tanpa filter maupun dengan filter
  const filters = typeof filtersOrEnabled === 'object' ? filtersOrEnabled : undefined;
  const enabled = typeof filtersOrEnabled === 'boolean' ? filtersOrEnabled : maybeEnabled;

  return useQuery({
    queryKey: filters
      ? ([...ADMIN_VOUCHERS_QUERY_KEY, filters] as const)
      : ADMIN_VOUCHERS_QUERY_KEY,
    queryFn: () => fetchAdminVouchers(filters),
    enabled,
    staleTime: 60 * 1000,
    retry: 1,
  });
}
