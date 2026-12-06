/**
 * API Query Hook untuk mengambil daftar sesi penayangan operasional yang aktif pada Mobile QR Gate Scanner.
 */

// Impor useQuery dan tipe hasil query dari TanStack Query
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe item sesi scanner dan parameter filter pencarian sesi
import type { ScannerSessionItem, ScannerSessionsFilterParams } from '../types';

/** Prefix query key untuk cache daftar sesi operasional QR scanner. */
export const SCANNER_SESSIONS_QUERY_KEY = ['admin', 'scanner', 'sessions'] as const;

/** Mengambil daftar sesi penayangan beserta waktu server dari endpoint `/admin/scanner/sessions`. */
export async function fetchScannerSessions(
  params?: ScannerSessionsFilterParams
): Promise<{ sessions: ScannerSessionItem[]; serverTime: string }> {
  // Petakan filter scope waktu dan kata kunci pencarian jika tersedia
  const queryParams: Record<string, string> = {};
  if (params?.scope) queryParams.scope = params.scope;
  if (params?.search?.trim()) queryParams.search = params.search.trim();

  const response = await apiClient.get<ApiResponse<ScannerSessionItem[]>>(
    '/admin/scanner/sessions',
    {
      params: queryParams,
    }
  );

  // Normalisasi daftar sesi dan ambil server_time sebagai acuan status gerbang
  const rawData = response.data?.data;
  const sessions = Array.isArray(rawData) ? rawData : [];
  const serverTime = response.data?.server_time || new Date().toISOString();

  return { sessions, serverTime };
}

/** Custom React Query hook dengan polling berkala 25 detik agar counter check-in antar staf di venue tetap sinkron. */
export function useScannerSessionsQuery(
  params?: ScannerSessionsFilterParams,
  enabled = true
): UseQueryResult<{ sessions: ScannerSessionItem[]; serverTime: string }, Error> {
  return useQuery({
    queryKey: [...SCANNER_SESSIONS_QUERY_KEY, params],
    queryFn: () => fetchScannerSessions(params),
    enabled,
    staleTime: 15_000, // 15 detik untuk data presisi gerbang
    refetchInterval: 25_000, // Background polling 25 detik agar counter antar staf tetap sinkron
    retry: 2,
  });
}
