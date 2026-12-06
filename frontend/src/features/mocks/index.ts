/**
 * PUBLIC API GATEWAY — DOMAIN MOCKS
 * Berkas barrel untuk mengekspor worker dan daftar handler MSW bagi simulasi API lokal.
 */

// Mengekspor instance browser worker MSW untuk mencegat request HTTP di lingkungan pengembangan/testing
export { worker } from './browser';
// Mengekspor kumpulan handler MSW gabungan dari seluruh domain fitur
export { handlers } from './handlers';
