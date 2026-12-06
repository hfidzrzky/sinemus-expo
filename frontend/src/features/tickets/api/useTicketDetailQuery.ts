/**
 * Query API Detail E-Tiket (useTicketDetailQuery)
 * Mengambil detail lengkap satu tiket berdasarkan kode tiket (ticket_code) untuk tampilan detail atau verifikasi.
 */

// Hook TanStack Query untuk fetching detail e-tiket
import { useQuery, type UseQueryResult } from '@tanstack/react-query';
// Klien HTTP Axios terkonfigurasi untuk komunikasi ke backend API
import apiClient from '@/lib/api-client';
// Tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Tipe data detail lengkap tiket screening
import type { TicketDetail } from '../types';

// Kunci cache dasar TanStack Query untuk detail tiket
export const TICKET_DETAIL_QUERY_KEY = ['user', 'ticket-detail'] as const;

// Fungsi pengambil detail e-tiket dari endpoint GET /user/tickets/:ticketCode
export async function fetchTicketDetail(ticketCode: string): Promise<TicketDetail> {
  const response = await apiClient.get<ApiResponse<TicketDetail>>(`/user/tickets/${ticketCode}`);
  return response.data.data;
}

// Ekspor hook React Query untuk mengambil detail tiket ketika ticketCode tersedia dan aktif
export function useTicketDetailQuery(
  ticketCode: string | null,
  enabled = true
): UseQueryResult<TicketDetail, Error> {
  return useQuery({
    queryKey: [...TICKET_DETAIL_QUERY_KEY, ticketCode],
    queryFn: () => {
      if (!ticketCode) {
        throw new Error('Ticket code is required');
      }
      return fetchTicketDetail(ticketCode);
    },
    enabled: Boolean(ticketCode) && enabled,
    staleTime: 60 * 1000,
  });
}
