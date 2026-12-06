/**
 * Query API Daftar Tiket Pengguna (useMyTicketsQuery)
 * Mengambil daftar tiket screening bioskop milik pengguna dengan dukungan filter status (upcoming, past, pending, all).
 */

// Hook TanStack Query untuk fetching data daftar tiket
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Klien HTTP Axios terkonfigurasi untuk komunikasi ke backend API
import apiClient from '@/lib/api-client';
// Tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Tipe data item tiket dan opsi filter status
import type { TicketItem, TicketFilterStatus } from '../types';

// Kunci cache dasar TanStack Query untuk daftar tiket pengguna
export const MY_TICKETS_QUERY_KEY = ['user', 'tickets'] as const;

// Fungsi pengambil daftar tiket pengguna dari endpoint GET /user/tickets dengan filter opsional
export async function fetchMyTickets(status?: TicketFilterStatus): Promise<TicketItem[]> {
  // Sertakan parameter query status hanya jika tidak bernilai 'all'
  const params: Record<string, string> = {};
  if (status && status !== 'all') {
    params.status = status;
  }

  const response = await apiClient.get<ApiResponse<TicketItem[]>>('/user/tickets', {
    params,
  });

  return response.data.data;
}

// Ekspor hook React Query untuk mengambil dan meng-cache daftar tiket berdasarkan status filter
export function useMyTicketsQuery(
  status: TicketFilterStatus = 'all',
  enabled = true
): UseQueryResult<TicketItem[], Error> {
  return useQuery({
    queryKey: [...MY_TICKETS_QUERY_KEY, status],
    queryFn: () => fetchMyTickets(status),
    enabled,
    staleTime: 60 * 1000, // 1 minute
    retry: 1,
  });
}
