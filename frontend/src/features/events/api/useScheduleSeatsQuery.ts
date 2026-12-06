/**
 * Berkas API dan TanStack Query hook untuk mengambil peta kursi (seat map) secara real-time berdasarkan jadwal tayang.
 */

// Impor hook useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios untuk request ke API backend
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons standar API
import type { ApiResponse } from '@/types/api';
// Impor tipe data peta kursi jadwal tayang
import type { ScheduleSeatMap } from '../types';

// Kunci dasar cache query untuk peta kursi per jadwal
export const SCHEDULE_SEATS_QUERY_KEY = ['schedules', 'seats'] as const;

/**
 * Fungsi fetcher asinkron untuk mengambil denah kursi dari endpoint `/schedules/{scheduleId}/seats`.
 */
export async function fetchScheduleSeats(scheduleId: number): Promise<ScheduleSeatMap> {
  const response = await apiClient.get<ApiResponse<ScheduleSeatMap>>(
    `/schedules/${scheduleId}/seats`
  );
  return response.data.data;
}

/**
 * Hook React Query untuk mengambil dan melakukan polling status kursi setiap 10 detik saat penonton memilih kursi.
 */
export function useScheduleSeatsQuery(
  scheduleId: number | undefined,
  enabled = true
): UseQueryResult<ScheduleSeatMap, Error> {
  return useQuery({
    queryKey: [...SCHEDULE_SEATS_QUERY_KEY, scheduleId],
    queryFn: () => {
      // Validasi defensif jika scheduleId belum tersedia
      if (!scheduleId) throw new Error('Schedule ID diperlukan.');
      return fetchScheduleSeats(scheduleId);
    },
    enabled: Boolean(scheduleId) && enabled,
    // Polling interval 10s for live seat status if user is in booking view
    refetchInterval: 10000,
    staleTime: 5000,
    retry: 1,
  });
}
