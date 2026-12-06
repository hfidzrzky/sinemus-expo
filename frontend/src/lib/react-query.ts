/**
 * Konfigurasi Instance TanStack React Query (`react-query.ts`)
 * Menetapkan kebijakan default caching, stale time, garbage collection, dan percobaan ulang (retry)
 * untuk seluruh query serta mutasi server state di aplikasi.
 */

// Konstruktor `QueryClient` dari TanStack React Query untuk mengelola cache server state
import { QueryClient } from '@tanstack/react-query';

/**
 * Instance singleton `QueryClient` yang dibagikan ke seluruh aplikasi via `QueryProvider`.
 * Mengatur perilaku default agar hemat permintaan jaringan dan konsisten di seluruh fitur.
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Mencegah refetch otomatis yang tidak perlu saat pengguna berpindah tab browser
      refetchOnWindowFocus: false,
      // Mengulang query gagal maksimal 1 kali sebelum menampilkan status error
      retry: 1,
      // Data dianggap segar selama 5 menit sebelum memicu background refetch
      staleTime: 1000 * 60 * 5, // 5 menit
      // Cache query yang tidak aktif disimpan di memori selama 15 menit
      gcTime: 1000 * 60 * 15, // 15 menit
    },
    mutations: {
      // Mutasi (POST/PUT/DELETE) tidak diulang otomatis untuk menghindari transaksi ganda
      retry: 0,
    },
  },
});
