/**
 * API Mutation Hook untuk menerbitkan Signed Playback Token pratinjau video Cloudflare Stream di panel Admin.
 */

// Impor useMutation dari TanStack Query untuk mengeksekusi permintaan token ke backend
import { useMutation } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';

/** Struktur respons token pratinjau bertanda tangan untuk pemutar video Cloudflare Stream admin. */
export interface StreamPreviewTokenResponse {
  uid: string;
  signed_token: string;
  preview_iframe_url: string;
  playback_hls_url: string;
  expires_in: number;
}

/** Mutation hook untuk menghasilkan signed token pratinjau sementara berdasarkan UID video Cloudflare Stream. */
export function useGenerateStreamPreviewTokenMutation() {
  return useMutation<StreamPreviewTokenResponse, Error, string>({
    mutationFn: async (uid: string) => {
      const response = await apiClient.post<ApiResponse<StreamPreviewTokenResponse>>(
        `/admin/cloudflare/stream/${uid}/token`
      );
      return response.data.data;
    },
  });
}
