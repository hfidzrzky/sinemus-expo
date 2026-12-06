/**
 * Berkas API dan TanStack Query hooks untuk mengambil daftar acara, daftar kota, dan format acara.
 */

// Impor hook useQuery, placeholder keepPreviousData, dan tipe hasil query dari TanStack Query
import { useQuery, keepPreviousData, type UseQueryResult } from '@tanstack/react-query';
// Impor instance Axios yang sudah terkonfigurasi untuk komunikasi API backend
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons standar dan respons terpaginasi
import type { ApiResponse, PaginatedApiResponse } from '@/types/api';
// Impor tipe data domain events
import type {
  EventSummary,
  EventFilterParams,
  EventsPaginationMeta,
  PaginatedEventsResult,
  EventFormatItem,
} from '../types';

// Kunci cache query untuk daftar acara terpaginasi
export const EVENTS_QUERY_KEY = ['events', 'list'] as const;
// Kunci cache query untuk daftar kota penyelenggaraan acara
export const EVENT_CITIES_QUERY_KEY = ['events', 'cities'] as const;
// Kunci cache query untuk daftar format acara tersedia
export const EVENT_FORMATS_QUERY_KEY = ['events', 'formats'] as const;

/**
 * Fungsi fetcher asinkron untuk mengambil daftar acara dari endpoint `/events` dengan filter opsional.
 */
export async function fetchEvents(
  params?: EventFilterParams,
  signal?: AbortSignal
): Promise<PaginatedEventsResult> {
  // Bangun parameter query string hanya untuk filter yang bernilai aktif
  const queryParams: Record<string, string | number> = {};

  if (params?.city && params.city !== 'Semua Kota') {
    queryParams.city = params.city;
  }
  if (params?.event_type && params.event_type !== 'all') {
    queryParams.event_type = params.event_type;
  }
  if (params?.search?.trim()) {
    queryParams.search = params.search.trim();
  }
  if (params?.page) {
    queryParams.page = params.page;
  }

  // Kirim permintaan GET ke endpoint daftar acara dengan dukungan AbortSignal
  const response = await apiClient.get<PaginatedApiResponse<EventSummary, EventsPaginationMeta>>(
    '/events',
    {
      params: queryParams,
      signal,
    }
  );

  // Kembalikan data daftar acara dan metadata paginasinya
  return {
    events: response.data.data,
    meta: response.data.meta,
  };
}

/**
 * Hook React Query untuk mengambil dan melakukan caching daftar acara berdasarkan parameter filter.
 */
export function useEventsQuery(
  params?: EventFilterParams,
  enabled = true
): UseQueryResult<PaginatedEventsResult, Error> {
  return useQuery({
    queryKey: [...EVENTS_QUERY_KEY, params],
    queryFn: ({ signal }) => fetchEvents(params, signal),
    enabled,
    staleTime: 5 * 60 * 1000,
    placeholderData: keepPreviousData,
    retry: 1,
  });
}

/**
 * Fungsi fetcher asinkron untuk mengambil daftar kota yang memiliki acara aktif.
 */
export async function fetchEventCities(): Promise<string[]> {
  const response = await apiClient.get<ApiResponse<string[]>>('/events/cities');
  return response.data.data;
}

/**
 * Hook React Query untuk mengambil daftar kota acara dengan waktu cache 10 menit.
 */
export function useEventCitiesQuery(enabled = true): UseQueryResult<string[], Error> {
  return useQuery({
    queryKey: EVENT_CITIES_QUERY_KEY,
    queryFn: fetchEventCities,
    enabled,
    staleTime: 10 * 60 * 1000,
  });
}

/**
 * Fungsi fetcher asinkron untuk mengambil daftar format acara yang tersedia beserta jumlahnya.
 */
export async function fetchEventFormats(): Promise<EventFormatItem[]> {
  const response = await apiClient.get<ApiResponse<EventFormatItem[]>>('/events/formats');
  return response.data.data;
}

/**
 * Hook React Query untuk mengambil daftar format acara dengan waktu cache 10 menit.
 */
export function useEventFormatsQuery(enabled = true): UseQueryResult<EventFormatItem[], Error> {
  return useQuery({
    queryKey: EVENT_FORMATS_QUERY_KEY,
    queryFn: fetchEventFormats,
    enabled,
    staleTime: 10 * 60 * 1000,
  });
}
