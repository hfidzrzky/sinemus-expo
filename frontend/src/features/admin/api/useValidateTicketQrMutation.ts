/**
 * API Mutation Hook untuk memvalidasi hash QR e-tiket penonton dan mencatat status check-in di gate venue.
 */

// Impor useMutation dari TanStack Query untuk mengeksekusi permintaan validasi tiket ke backend
import { useMutation } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe payload dan respons validasi QR e-tiket
import type { TicketValidationPayload, TicketValidationResponse } from '../types';

/** Tipe hasil mutasi validasi QR yang menyertakan timestamp `server_time` dari amplop respons API. */
export type TicketValidationMutationResult = TicketValidationResponse & {
  _server_time: string;
};

/** Mutation hook untuk memvalidasi QR e-tiket dan melakukan check-in penonton pada endpoint `/admin/tickets/validate`. */
export function useValidateTicketQrMutation() {
  return useMutation<TicketValidationMutationResult, Error, TicketValidationPayload>({
    mutationFn: async (payload) => {
      const response = await apiClient.post<ApiResponse<TicketValidationResponse>>(
        '/admin/tickets/validate',
        payload
      );
      return {
        ...response.data.data,
        _server_time: response.data.server_time || new Date().toISOString(),
      };
    },
  });
}
