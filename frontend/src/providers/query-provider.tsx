/**
 * Provider TanStack React Query (`query-provider.tsx`)
 * Menyuntikkan instance `queryClient` global ke dalam pohon komponen React
 * untuk mendukung caching, refetching, dan mutasi data API secara deklaratif.
 */

// Pustaka inti React untuk tipe komponen dan `ReactNode`
import React from 'react';
// Komponen provider resmi dari TanStack React Query
import { QueryClientProvider } from '@tanstack/react-query';
// Instance `QueryClient` terkonfigurasi dengan default cache & retry policy
import { queryClient } from '@/lib/react-query';

/**
 * Properti untuk komponen `QueryProvider`.
 */
interface QueryProviderProps {
  /** Elemen anak yang akan mendapatkan akses ke cache `queryClient` */
  children: React.ReactNode;
}

/**
 * Membungkus elemen anak dengan `QueryClientProvider` menggunakan instance singleton `queryClient`.
 */
export function QueryProvider({ children }: QueryProviderProps): React.JSX.Element {
  return (
    // Konteks React Query global untuk seluruh hook `useQuery` dan `useMutation`
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
