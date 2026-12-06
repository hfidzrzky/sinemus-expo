/**
 * Berkas API dan TanStack Query hook untuk mengambil informasi lengkap satu acara berdasarkan ID atau slug.
 */

// Impor hook useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios untuk request ke API backend
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons standar API
import type { ApiResponse } from '@/types/api';
// Impor tipe detail acara dari modul types internal
import type { EventDetail } from '../types';

// Kunci dasar cache query untuk detail acara
export const EVENT_DETAIL_QUERY_KEY = ['events', 'detail'] as const;

/**
 * Fungsi fetcher asinkron untuk mengambil detail acara dari endpoint `/events/{idOrSlug}`.
 */
export async function fetchEventDetail(idOrSlug: string | number): Promise<EventDetail> {
  const response = await apiClient.get<ApiResponse<EventDetail>>(`/events/${idOrSlug}`);
  return response.data.data;
}

/**
 * Hook React Query untuk mengambil detail acara; aktif hanya jika `idOrSlug` tersedia dan `enabled` bernilai true.
 */
export function useEventDetailQuery(
  idOrSlug: string | number | undefined,
  enabled = true
): UseQueryResult<EventDetail, Error> {
  return useQuery({
    queryKey: [...EVENT_DETAIL_QUERY_KEY, idOrSlug],
    queryFn: () => {
      // Validasi defensif jika queryFn dipanggil tanpa parameter idOrSlug
      if (!idOrSlug) throw new Error('ID atau slug event diperlukan.');
      return fetchEventDetail(idOrSlug);
    },
    enabled: Boolean(idOrSlug) && enabled,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
