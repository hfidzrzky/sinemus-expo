/**
 * Custom Hook Konteks Smooth Scroll Lenis (`use-lenis.ts`)
 * Menyediakan akses cepat ke fungsi kontrol Lenis (`scrollToTop`, `scrollTo`, `stop`, `start`)
 * dari komponen mana pun di dalam pohon `LenisProvider`.
 */

// Hook React untuk membaca nilai context secara langsung
import { useContext } from 'react';
// Context Lenis beserta definisi tipe fungsi kontrol scroll-nya
import { LenisContext, type LenisContextValue } from '@/providers/lenis-context';

/**
 * Access global Lenis smooth-scroll controls inside any component.
 * Mengambil instance kontrol smooth-scroll Lenis global dari `LenisContext`.
 */
export function useLenis(): LenisContextValue {
  return useContext(LenisContext);
}
