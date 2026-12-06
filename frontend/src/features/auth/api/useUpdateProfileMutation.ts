/**
 * Layer API untuk pembaruan data profil pengguna.
 * Menyediakan fungsi mutasi dan hook TanStack Query untuk memperbarui nama, tanggal lahir, atau nomor WhatsApp.
 */

// Mengimpor hook mutasi dan pengakses query client dari TanStack Query
import { useMutation, useQueryClient, type UseMutationResult } from '@tanstack/react-query';
// Mengimpor instance klien HTTP terkonfigurasi untuk komunikasi ke backend API
import apiClient from '@/lib/api-client';
// Mengimpor tipe pembungkus respons standar API
import type { ApiResponse } from '@/types/api';
// Mengimpor tipe payload pembaruan profil dan entitas User
import type { UpdateProfilePayload, User } from '../types';
// Mengimpor query key data pengguna aktif untuk sinkronisasi cache pasca mutasi
import { CURRENT_USER_QUERY_KEY } from './useCurrentUserQuery';

// Mengekspor fungsi async untuk mengirim perubahan profil ke endpoint PUT /user/profile
export async function updateUserProfile(payload: UpdateProfilePayload): Promise<User> {
  const response = await apiClient.put<ApiResponse<User>>('/user/profile', payload);
  return response.data.data;
}

// Mengekspor custom mutation hook yang otomatis memperbarui cache current user setelah berhasil
export function useUpdateProfileMutation(): UseMutationResult<User, Error, UpdateProfilePayload> {
  // Mengakses instance QueryClient untuk memperbarui data cache secara langsung
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUserProfile,
    // Menyimpan objek user terbaru ke dalam cache agar UI langsung sinkron tanpa refetch ulang
    onSuccess: (updatedUser) => {
      queryClient.setQueryData(CURRENT_USER_QUERY_KEY, updatedUser);
    },
  });
}
