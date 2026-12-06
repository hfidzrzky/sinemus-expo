/**
 * Definisi Konteks Smooth Scroll Lenis (`lenis-context.ts`)
 * Menyediakan kontrak tipe dan nilai default aman (no-op) untuk `LenisContext`
 * agar hook `useLenis` dapat dipanggil tanpa error meski di luar provider.
 */

// Fungsi factory React untuk membuat objek Context
import { createContext } from 'react';

/**
 * Kontrak nilai dan metode kontrol scroll yang diekspos oleh `LenisProvider`.
 */
export interface LenisContextValue {
  /** Menggulir halaman kembali ke paling atas (`immediate: true` untuk instan tanpa animasi) */
  scrollToTop: (immediate?: boolean) => void;
  /** Menggulir halaman menuju target angka piksel, selector CSS, atau elemen DOM tertentu */
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { offset?: number; immediate?: boolean }
  ) => void;
  /** Menghentikan sementara pemrosesan smooth scroll (misal saat modal terbuka) */
  stop: () => void;
  /** Melanjutkan kembali pemrosesan smooth scroll */
  start: () => void;
}

/** Fungsi kosong bawaan sebagai fallback aman ketika komponen tidak dibungkus `LenisProvider` */
const noop = (): void => {};

/**
 * Objek React Context untuk mendistribusikan kontrol Lenis ke seluruh pohon komponen.
 */
export const LenisContext = createContext<LenisContextValue>({
  scrollToTop: noop,
  scrollTo: noop,
  stop: noop,
  start: noop,
});
