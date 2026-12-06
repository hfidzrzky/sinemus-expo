/**
 * Barrel Export Modul Mock API (`mocks/index.ts`)
 * Mengekspor instance browser worker dan daftar handler MSW melalui satu pintu masuk.
 */

// Ekspor worker MSW untuk dijalankan pada browser
export { worker } from './browser';
// Ekspor daftar gabungan handler MSW dari seluruh domain fitur
export { handlers } from './handlers';
