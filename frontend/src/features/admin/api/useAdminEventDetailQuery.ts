/**
 * API Query Hook untuk mengambil detail lengkap satu event pemutaran bioskop pada panel Admin.
 */

// Impor useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe item detail event admin
import type { AdminEventItem } from '../types';

/** Prefix query key untuk cache detail event admin. */
export const ADMIN_EVENT_DETAIL_QUERY_KEY = ['admin', 'events', 'detail'] as const;

/** Mengambil data detail event beserta venue dan jadwalnya berdasarkan ID event. */
export async function fetchAdminEventDetail(id: number): Promise<AdminEventItem> {
  const response = await apiClient.get<ApiResponse<AdminEventItem>>(`/admin/events/${id}`);
  return response.data.data;
}

/** Custom React Query hook untuk memuat detail event tertentu ketika ID valid dan enabled bernilai true. */
export function useAdminEventDetailQuery(
  id?: number,
  enabled = true
): UseQueryResult<AdminEventItem, Error> {
  return useQuery({
    queryKey: [...ADMIN_EVENT_DETAIL_QUERY_KEY, id],
    queryFn: () => {
      if (!id) throw new Error('ID Event tidak valid');
      return fetchAdminEventDetail(id);
    },
    enabled: Boolean(id && enabled),
    staleTime: 3 * 60 * 1000,
    retry: 1,
  });
}
