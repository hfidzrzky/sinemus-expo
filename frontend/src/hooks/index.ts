/**
 * Barrel Export Hooks Global (`hooks/index.ts`)
 * Menjadi gerbang ekspor terpusat untuk seluruh custom hooks dan tipe pendukung
 * yang bersifat reusable lintas fitur di aplikasi Sinemus.
 */

// Ekspor hook debounce nilai generik
export { useDebounce } from './useDebounce';
// Ekspor hook pencarian ter-debounce beserta tipe opsi dan hasilnya
export { useDebouncedSearch } from './useDebouncedSearch';
export type { UseDebouncedSearchOptions, UseDebouncedSearchResult } from './useDebouncedSearch';
// Ekspor hook pengelola riwayat pencarian terakhir di localStorage beserta tipe kembaliannya
export { useRecentSearches } from './useRecentSearches';
export type { UseRecentSearchesReturn } from './useRecentSearches';
// Ekspor hook pengelola hitung mundur rate-limit (HTTP 429) beserta tipe opsi dan kembaliannya
export { useRateLimitCooldown } from './useRateLimitCooldown';
export type {
  UseRateLimitCooldownOptions,
  UseRateLimitCooldownReturn,
} from './useRateLimitCooldown';
// Ekspor hook animasi kemunculan elemen saat scroll masuk viewport beserta tipe opsinya
export { useScrollReveal } from './use-scroll-reveal';
export type { UseScrollRevealOptions } from './use-scroll-reveal';
// Ekspor hook animasi elevasi hover kartu berbasis GSAP beserta tipe opsinya
export { useCardHover } from './use-card-hover';
export type { UseCardHoverOptions } from './use-card-hover';
// Ekspor hook akses konteks Lenis smooth-scroll beserta tipe nilai konteksnya
export { useLenis } from './use-lenis';
export type { LenisContextValue } from '@/providers/lenis-context';
