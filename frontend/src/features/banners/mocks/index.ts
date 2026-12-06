/**
 * PUBLIC API GATEWAY — BANNERS MOCKS
 * Berkas barrel untuk mengekspor handler dan data fixture MSW domain banner.
 */

// Mengekspor daftar handler MSW untuk mencegat endpoint API banner
export { bannersHandlers } from './handlers';
// Mengekspor data dummy daftar banner aktif untuk kebutuhan mock dan pengujian
export { MOCK_BANNERS } from './fixtures';
