/**
 * API Mutation Hooks untuk integrasi Cloudflare Images pada panel Admin.
 * Menyediakan sesi direct-upload gambar dan penghapusan aset gambar dari penyimpanan Cloudflare.
 */

// Impor useMutation dari TanStack Query untuk mengeksekusi permintaan mutasi API
import { useMutation } from '@tanstack/react-query';
// Impor instance Axios terkonfigurasi untuk komunikasi API
import apiClient from '@/lib/api-client';
// Impor tipe amplop respons API standar
import type { ApiResponse } from '@/types/api';
// Impor tipe respons pembuatan URL direct upload Cloudflare Images
import type { CloudflareDirectUploadResponse } from '../types';

/** Mutation hook untuk meminta one-time direct upload URL dari backend ke Cloudflare Images. */
export function useCreateImageDirectUploadMutation() {
  return useMutation<CloudflareDirectUploadResponse, Error, { asset_type?: string }>({
    mutationFn: async ({ asset_type = 'general' }) => {
      const response = await apiClient.post<ApiResponse<CloudflareDirectUploadResponse>>(
        '/admin/cloudflare/images/direct-upload',
        { asset_type }
      );
      return response.data.data;
    },
  });
}

/** Mutation hook untuk menghapus aset gambar di Cloudflare Images berdasarkan `imageId`. */
export function useDeleteCloudflareImageMutation() {
  return useMutation<{ image_id: string }, Error, string>({
    mutationFn: async (imageId) => {
      const response = await apiClient.delete<ApiResponse<{ image_id: string }>>(
        `/admin/cloudflare/images/${imageId}`
      );
      return response.data.data;
    },
  });
}
