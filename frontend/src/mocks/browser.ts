/**
 * Konfigurasi Worker MSW Browser (`mocks/browser.ts`)
 * Menginisialisasi Mock Service Worker di lingkungan browser menggunakan daftar
 * gabungan handler API dari seluruh domain fitur.
 */

// Utilitas Mock Service Worker untuk mendaftarkan Service Worker di browser
import { setupWorker } from 'msw/browser';
// Gabungan seluruh request handler mock dari setiap domain fitur
import { handlers } from './handlers';

/**
 * Instance worker MSW siap pakai yang dijalankan oleh `main.tsx` saat mode mock aktif.
 */
export const worker = setupWorker(...handlers);
