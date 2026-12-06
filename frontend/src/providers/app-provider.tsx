/**
 * Provider Komposit Utama Aplikasi (`app-provider.tsx`)
 * Menggabungkan seluruh provider tingkat root (`QueryProvider`, `AuthProvider`)
 * dan komponen notifikasi global `Toaster` dari Sonner dengan tema gelap Obsidian.
 */

// Pustaka inti React untuk tipe komponen dan `ReactNode`
import React from 'react';
// Komponen container notifikasi toast dari pustaka Sonner
import { Toaster } from 'sonner';
// Provider TanStack React Query untuk manajemen server state dan cache
import { QueryProvider } from './query-provider';
// Provider konteks autentikasi pengguna dari public gateway domain auth
import { AuthProvider } from '@/features/auth';

/**
 * Properti untuk komponen `AppProvider`.
 */
interface AppProviderProps {
  /** Elemen anak yang akan menerima seluruh konteks global aplikasi */
  children: React.ReactNode;
}

/**
 * Membungkus aplikasi dengan provider server-state, autentikasi, serta notifikasi toast global.
 */
export function AppProvider({ children }: AppProviderProps): React.JSX.Element {
  return (
    // Lapisan cache dan manajemen query API global
    <QueryProvider>
      {/* Lapisan state autentikasi Google OAuth & sesi pengguna */}
      <AuthProvider>
        {/* Konten utama aplikasi */}
        {children}
        {/* Container toast notifikasi global dengan styling tema gelap Vercel Obsidian */}
        <Toaster
          theme="dark"
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            style: {
              background: '#121212',
              borderColor: '#2E2E2E',
              color: '#FAFAFA',
            },
            classNames: {
              toast: 'pr-9',
              closeButton:
                '!left-auto !right-3 !top-3.5 !transform-none !border !border-neutral-800 !bg-neutral-900 !text-neutral-400 hover:!text-white hover:!bg-neutral-800 hover:!border-neutral-700 transition-colors',
            },
          }}
        />
      </AuthProvider>
    </QueryProvider>
  );
}
