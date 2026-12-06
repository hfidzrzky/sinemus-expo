/**
 * Tickets & Access Domain Types
 * Mendefinisikan seluruh tipe data TypeScript untuk e-tiket screening bioskop dan daftar film sewa pengguna.
 * Sinkron 100% dengan contracts/tickets.contract.json
 */

// Jenis event penayangan fisik yang didukung saat ini
export type EventType = 'regular';

// Status pembayaran transaksi tiket di gateway Midtrans/backend
export type TicketPaymentStatus = 'pending' | 'paid' | 'expired' | 'failed' | 'cancelled';

// Status validasi kedatangan penonton saat pemindaian QR di venue
export type TicketCheckinStatus = 'pending' | 'checked_in';

// Struktur ringkasan tiket untuk halaman daftar tiket pengguna dan banner pembayaran tertunda
export interface TicketItem {
  id: number;
  order_id: string;
  event_type: EventType;
  ticket_code: string | null;
  qr_hash: string | null;
  event_title: string;
  poster_url: string;
  venue_name: string;
  city: string;
  show_time: string; // ISO date-time string
  seat_codes: string[];
  payment_status: TicketPaymentStatus;
  checkin_status?: TicketCheckinStatus;
  gross_amount?: number | null;
  net_amount?: number | null;
  snap_token?: string | null;
  expires_at?: string | null;
  is_upcoming: boolean;
}

// Struktur detail lengkap satu e-tiket beserta identitas pembeli, alamat venue, dan rincian pembayaran
export interface TicketDetail {
  id: number;
  order_id: string;
  event_type: EventType;
  ticket_code: string | null;
  qr_hash: string | null;
  buyer_name: string;
  buyer_phone: string;
  event_title: string;
  poster_url: string;
  venue_name: string;
  venue_address: string;
  city: string;
  show_time: string; // ISO date-time string
  seat_codes: string[];
  paid_amount: number;
  formatted_paid_amount: string;
  paid_at: string; // ISO date-time string
  checkin_status?: TicketCheckinStatus;
  checkin_at?: string | null;
}

// Struktur item film VoD yang sedang atau pernah disewa oleh pengguna
export interface MyFilmRentalItem {
  movie_id: number;
  slug: string;
  title: string;
  poster_url: string;
  genre: string;
  duration_minutes: number;
  rental_expires_at: string; // ISO date-time string
  remaining_seconds: number;
  is_expired: boolean;
}

// Opsi filter status daftar tiket pada permintaan GET /user/tickets
export type TicketFilterStatus = 'upcoming' | 'past' | 'all' | 'pending';
