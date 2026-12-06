/**
 * Mock Handlers untuk Domain Tiket Saya & Akses Sewa
 * Mensimulasikan endpoint daftar tiket, detail e-tiket, dan daftar film sewa pengguna untuk MSW.
 * Sinkron 100% dengan contracts/tickets.contract.json
 */

// Utilitas Mock Service Worker untuk mencegat permintaan HTTP dan mengembalikan respons JSON
import { http, HttpResponse } from 'msw';
// Data fixture statis daftar tiket, kamus detail tiket, dan daftar film sewa mock
import { mockTicketItems, mockTicketDetails, mockFilmRentals } from './fixtures';

// Kumpulan handler MSW untuk seluruh endpoint domain tiket dan akses sewa pengguna
export const ticketsHandlers = [
  // 1. listMyTickets: Mock GET /api/v1/user/tickets dengan filter status upcoming, past, dan pending
  http.get('*/api/v1/user/tickets', ({ request }) => {
    const url = new URL(request.url);
    const statusParam = url.searchParams.get('status');
    const now = new Date();

    // Saring daftar tiket sesuai parameter status yang diminta
    let filtered = [...mockTicketItems];
    if (statusParam === 'upcoming') {
      filtered = filtered.filter((t) => t.is_upcoming);
    } else if (statusParam === 'past') {
      filtered = filtered.filter((t) => !t.is_upcoming);
    } else if (statusParam === 'pending') {
      filtered = filtered.filter((t) => t.payment_status === 'pending');
    }

    return HttpResponse.json({
      success: true,
      message: 'Daftar tiket berhasil diambil.',
      data: filtered,
      server_time: now.toISOString(),
    });
  }),

  // 2. getTicketDetail: Mock GET /api/v1/user/tickets/:ticket_code untuk mengambil detail lengkap e-tiket
  http.get('*/api/v1/user/tickets/:ticket_code', ({ params }) => {
    const ticketCode = String(params.ticket_code);
    const now = new Date();

    const detail = mockTicketDetails[ticketCode];
    if (!detail) {
      // Cari di mockTicketItems dan konstruksi detail fallback jika tidak ada di kamus mockTicketDetails
      const item = mockTicketItems.find((t) => t.ticket_code === ticketCode);
      if (item) {
        return HttpResponse.json({
          success: true,
          message: 'Detail tiket berhasil diambil.',
          data: {
            id: item.id,
            order_id: item.order_id,
            event_type: item.event_type,
            ticket_code: item.ticket_code,
            qr_hash: item.qr_hash,
            buyer_name: 'Penonton Sinemus',
            buyer_phone: '081234567890',
            event_title: item.event_title,
            poster_url: item.poster_url,
            venue_name: item.venue_name,
            venue_address: `${item.venue_name}, ${item.city}`,
            city: item.city,
            show_time: item.show_time,
            seat_codes: item.seat_codes,
            paid_amount: 100000,
            formatted_paid_amount: 'Rp 100.000',
            paid_at: item.show_time,
            checkin_status: item.checkin_status || 'pending',
            checkin_at: null,
          },
          server_time: now.toISOString(),
        });
      }

      // Kembalikan HTTP 404 jika kode tiket tidak ditemukan
      return HttpResponse.json(
        {
          success: false,
          message: 'Tiket tidak ditemukan.',
          error_code: 'TICKET_NOT_FOUND',
          server_time: now.toISOString(),
        },
        { status: 404 }
      );
    }

    return HttpResponse.json({
      success: true,
      message: 'Detail e-tiket berhasil diambil.',
      data: detail,
      server_time: now.toISOString(),
    });
  }),

  // 3. listMyFilms: Mock GET /api/v1/user/films untuk mengambil daftar film VoD yang disewa pengguna
  http.get('*/api/v1/user/films', () => {
    const now = new Date();
    return HttpResponse.json({
      success: true,
      message: 'Daftar film sewa aktif berhasil diambil.',
      data: mockFilmRentals,
      server_time: now.toISOString(),
    });
  }),
];
