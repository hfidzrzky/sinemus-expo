/**
 * API Query Hook untuk mengambil daftar event pemutaran bioskop beserta dukungan filter pada panel Admin.
 */

// Impor useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe respons paginasi API standar
import type { PaginatedApiResponse } from '@/types/api';
// Impor tipe item event admin
import type { AdminEventItem } from '../types';

/** Prefix query key untuk cache daftar event admin. */
export const ADMIN_EVENTS_QUERY_KEY = ['admin', 'events', 'list'] as const;

/** Parameter filter opsional untuk menyaring daftar event pada halaman manajemen event admin. */
export interface AdminEventsFilterParams {
  search?: string;
  type?: 'all' | 'regular';
  event_type?: 'all' | 'regular';
  seating_type?: 'all' | 'assigned_seating' | 'general_admission';
  status?: 'all' | 'published' | 'draft';
  city?: string;
  per_page?: number;
}

/** Mengambil daftar event admin dari backend dengan normalisasi parameter filter dan bentuk data array. */
export async function fetchAdminEvents(
  params?: AdminEventsFilterParams
): Promise<AdminEventItem[]> {
  // Bangun parameter query string hanya untuk filter yang aktif/bukan 'all'
  const queryParams: Record<string, string> = {};
  if (params?.search?.trim()) queryParams.search = params.search.trim();

  const selectedType = params?.event_type ?? params?.type;
  if (selectedType && selectedType !== 'all') {
    queryParams.event_type = selectedType;
    queryParams.type = selectedType;
  }

  if (params?.seating_type && params.seating_type !== 'all') {
    queryParams.seating_type = params.seating_type;
  }

  if (params?.status && params.status !== 'all') queryParams.status = params.status;
  if (params?.city && params.city !== 'all') queryParams.city = params.city;
  if (params?.per_page) queryParams.per_page = String(params.per_page);

  const response = await apiClient.get<PaginatedApiResponse<AdminEventItem>>('/admin/events', {
    params: queryParams,
  });

  // Tangani variasi struktur respons array langsung maupun objek paginasi bersarang
  const rawData = response.data?.data;
  if (Array.isArray(rawData)) {
    return rawData;
  }
  if (
    rawData &&
    typeof rawData === 'object' &&
    Array.isArray((rawData as unknown as { data?: AdminEventItem[] }).data)
  ) {
    return (rawData as unknown as { data: AdminEventItem[] }).data;
  }
  return [];
}

/** Custom React Query hook untuk mengambil daftar event admin berdasarkan parameter filter aktif. */
export function useAdminEventsQuery(
  params?: AdminEventsFilterParams,
  enabled = true
): UseQueryResult<AdminEventItem[], Error> {
  return useQuery({
    queryKey: [...ADMIN_EVENTS_QUERY_KEY, params],
    queryFn: () => fetchAdminEvents(params),
    enabled,
    staleTime: 3 * 60 * 1000,
    retry: 1,
  });
}
