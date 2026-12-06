/**
 * Layer API untuk autentikasi Google OAuth2.
 * Menyediakan fungsi mutasi dan hook TanStack Query untuk menukar Google ID Token menjadi Sanctum token di backend.
 */

// Mengimpor hook useMutation dan tipe hasilnya dari TanStack Query
import { useMutation, type UseMutationResult } from '@tanstack/react-query';
// Mengimpor instance klien HTTP terkonfigurasi untuk komunikasi ke backend API
import apiClient from '@/lib/api-client';
// Mengimpor tipe pembungkus respons standar API
import type { ApiResponse } from '@/types/api';
// Mengimpor tipe payload dan respons autentikasi Google
import type { GoogleAuthPayload, GoogleAuthResponseData } from '../types';

// Mengekspor fungsi async untuk mengirim Google ID Token ke endpoint POST /auth/google
export async function loginWithGoogle(payload: GoogleAuthPayload): Promise<GoogleAuthResponseData> {
  const response = await apiClient.post<ApiResponse<GoogleAuthResponseData>>(
    '/auth/google',
    payload
  );
  return response.data.data;
}

// Mengekspor custom mutation hook untuk mengeksekusi proses login Google dari lapisan UI/Context
export function useGoogleAuthMutation(): UseMutationResult<
  GoogleAuthResponseData,
  Error,
  GoogleAuthPayload
> {
  return useMutation({
    mutationFn: loginWithGoogle,
  });
}
