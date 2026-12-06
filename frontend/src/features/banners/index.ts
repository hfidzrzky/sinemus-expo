/**
 * PUBLIC API GATEWAY — DOMAIN BANNERS
 * Mengikuti aturan AGENTS.md: Hanya diekspor melalui index.ts
 * Berkas ini menjadi satu-satunya pintu ekspor tipe, API query, komponen UI, dan MSW mock untuk domain banner.
 */

// Mengekspor tipe data kontrak banner (item banner, mode tampilan, dan tipe tautan)
export type { BannerItem, BannerDisplayMode, BannerLinkType } from './types';

// Mengekspor custom hook TanStack Query, fungsi fetcher, dan query key untuk mengambil banner aktif
export { useBannersQuery, fetchBanners, BANNERS_QUERY_KEY } from './api/useBannersQuery';

// Mengekspor komponen carousel hero banner utama
export { HeroBannerCarousel } from './components/HeroBannerCarousel';
// Mengekspor komponen fallback saat daftar banner kosong beserta tipe props-nya
export {
  HeroBannerEmptyState,
  type HeroBannerEmptyStateProps,
} from './components/HeroBannerEmptyState';

// Mengekspor daftar handler MSW untuk simulasi endpoint API banner
export { bannersHandlers } from './mocks';
