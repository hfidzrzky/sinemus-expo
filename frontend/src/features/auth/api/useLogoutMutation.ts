/**
 * Layer API untuk proses keluar sesi (logout).
 * Menyediakan fungsi dan mutation hook untuk mencabut (revoke) token Sanctum pengguna di backend.
 */

// Mengimpor hook useMutation dan tipe hasilnya dari TanStack Query
import { useMutation, type UseMutationResult } from '@tanstack/react-query';
// Mengimpor instance klien HTTP terkonfigurasi untuk komunikasi ke backend API
import apiClient from '@/lib/api-client';
// Mengimpor utilitas penyimpanan token lokal untuk mengambil token aktif bila tidak diteruskan secara eksplisit
import { tokenStorage } from '@/lib/token-storage';
// Mengimpor tipe pembungkus respons standar API
import type { ApiResponse } from '@/types/api';

/**
 * Revokasi sesi token pengguna di backend.
 *
 * Menerima opsional parameter `token`. Jika `tokenStorage.clear()` telah dipanggil
 * secara sinkron oleh UI, token yang telah disimpan sebelum clear akan digunakan untuk
 * menyertakan header `Authorization: Bearer <token>`, sehingga backend Laravel Sanctum
 * dapat me-revoke token tersebut tanpa mengalami HTTP 401 Unauthorized.
 *
 * @param token - Optional Sanctum Bearer token yang akan di-revoke
 */
// Mengekspor fungsi async untuk mengirim request logout ke endpoint POST /auth/logout
export async function logoutUser(token?: string): Promise<void> {
  // Mengambil token dari parameter atau fallback ke penyimpanan lokal
  const authToken = token || tokenStorage.getToken();
  if (!authToken) return;

  try {
    await apiClient.post<ApiResponse<null>>(
      '/auth/logout',
      {},
      {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      }
    );
  } catch {
    // Intentionally ignored — sesi lokal sudah dibersihkan dan dipastikan aman.
  }
}

// Mengekspor custom mutation hook untuk menjalankan proses revokasi token saat pengguna logout
export function useLogoutMutation(): UseMutationResult<void, Error, string | undefined> {
  return useMutation({
    mutationFn: (token?: string) => logoutUser(token),
  });
}
