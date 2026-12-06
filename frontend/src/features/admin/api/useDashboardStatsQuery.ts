/**
 * API Query Hook untuk mengambil statistik eksekutif, tren pendapatan, dan performa teratas pada Dashboard Admin.
 */

// Impor useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe data statistik dashboard dan pilihan rentang periode
import type { AdminDashboardStats, DashboardPeriod } from '../types';

/** Prefix query key untuk cache data statistik dashboard admin. */
export const ADMIN_DASHBOARD_STATS_QUERY_KEY = ['admin', 'dashboard', 'stats'] as const;

/** Parameter filter periode waktu (preset atau custom tanggal) untuk statistik dashboard. */
export interface DashboardStatsFilterParams {
  period?: DashboardPeriod;
  startDate?: string;
  endDate?: string;
}

/** Mengambil ringkasan statistik dashboard admin dari endpoint `/admin/dashboard/stats`. */
export async function fetchAdminDashboardStats(
  params?: DashboardStatsFilterParams
): Promise<AdminDashboardStats> {
  // Petakan parameter periode dan rentang tanggal custom ke query string API
  const queryParams: Record<string, string> = {};
  if (params?.period && params.period !== 'custom') {
    queryParams.period = params.period;
  }
  if (params?.startDate) {
    queryParams.start_date = params.startDate;
  }
  if (params?.endDate) {
    queryParams.end_date = params.endDate;
  }

  const response = await apiClient.get<ApiResponse<AdminDashboardStats>>('/admin/dashboard/stats', {
    params: queryParams,
  });
  return response.data.data;
}

/** Custom React Query hook untuk memuat data statistik dashboard sesuai filter periode aktif. */
export function useDashboardStatsQuery(
  params: DashboardStatsFilterParams = { period: '7d' },
  enabled = true
): UseQueryResult<AdminDashboardStats, Error> {
  return useQuery({
    queryKey: [...ADMIN_DASHBOARD_STATS_QUERY_KEY, params],
    queryFn: () => fetchAdminDashboardStats(params),
    enabled,
    staleTime: 2 * 60 * 1000,
    retry: 1,
  });
}
