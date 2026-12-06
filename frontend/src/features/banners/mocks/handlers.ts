/**
 * MSW Request Handlers untuk domain Banners.
 * Mensimulasikan endpoint HTTP GET banner aktif dengan format respons standar backend.
 */

// Mengimpor helper http dan HttpResponse dari Mock Service Worker (MSW)
import { http, HttpResponse } from 'msw';
// Mengimpor data dummy daftar banner aktif
import { MOCK_BANNERS } from './fixtures';

// Mengekspor array handler MSW untuk mencegat request API domain banner
export const bannersHandlers = [
  // Banners: Active Hero Banners Mock
  http.get('*/api/v1/banners', () => {
    return HttpResponse.json({
      success: true,
      message: 'Daftar banner aktif berhasil diambil.',
      data: MOCK_BANNERS,
      server_time: new Date().toISOString(),
    });
  }),
];
