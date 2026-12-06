/**
 * Berkas definisi tipe dan antarmuka TypeScript untuk domain Events.
 * Berperan sebagai kontrak tipe sisi klien agar sinkron dengan skema API backend.
 */

// Impor tipe metadata paginasi standar dari kontrak API global
import type { PaginationMeta } from '@/types/api';

/**
 * Events Feature Types
 * Sinkron 100% dengan contracts/events.contract.json & Spesifikasi Sinemus Screen (Expo Edition)
 */

// Jenis format acara pemutaran yang didukung saat ini
export type EventType = 'regular';
// Jenis pengaturan tempat duduk: kursi bernomor atau tiket bebas (tanpa kursi)
export type SeatingType = 'assigned_seating' | 'general_admission';
// Status ketersediaan kursi pada jadwal tertentu
export type SeatStatus = 'available' | 'locked' | 'booked' | 'disabled';
// Kategori tipe kursi di studio bioskop (standar, VIP, atau lorong)
export type SeatType = 'standard' | 'vip' | 'aisle';
// Klasifikasi batas usia penonton film
export type AgeRating = 'SU' | '13+' | '17+' | '21+';

// Struktur data ringkasan acara untuk ditampilkan pada daftar atau katalog acara
export interface EventSummary {
  id: number;
  slug: string;
  title: string;
  poster_url: string;
  backdrop_url?: string;
  venue_name: string;
  city: string;
  earliest_show_time: string;
  starting_price: number;
  formatted_starting_price: string;
  original_starting_price?: number | null;
  formatted_original_starting_price?: string | null;
  event_type?: EventType;
  seating_type?: SeatingType;
  cinema_partner?: string;
  sales_start_at?: string | null;
  sales_end_at?: string | null;
  event_concludes_at?: string | null;
  remaining_seats_count?: number;
  total_schedules_count?: number;
  is_featured?: boolean;
  genre?: string[];
  duration_minutes?: number;
  release_year?: number;
  age_rating?: AgeRating;
}

// Struktur data informasi lokasi/bioskop tempat penyelenggaraan acara
export interface EventVenueItem {
  id: number;
  event_id: number;
  venue_name: string;
  cinema_partner?: string | null;
  venue_address: string;
  city: string;
  google_maps_url?: string | null;
  created_at?: string;
  updated_at?: string;
}

// Struktur data jadwal tayang tunggal beserta harga tiket dan kapasitas kursi
export interface ScheduleItem {
  id: number;
  event_venue_id?: number | null;
  venue?: EventVenueItem | null;
  show_time: string;
  ticket_price: number;
  formatted_ticket_price: string;
  original_ticket_price?: number | null;
  formatted_original_ticket_price?: string | null;
  vip_ticket_price?: number | null;
  formatted_vip_ticket_price?: string | null;
  available_seats_count: number;
  total_seats: number;
  studio_name?: string;
}

// Struktur data objek pemeran dengan nama aktor dan peran karakter
export interface CastMember {
  actor: string;
  role?: string | null;
}

// Tipe gabungan item pemeran (mendukung format string lama maupun objek terstruktur)
export type CastItem = string | CastMember;

// Struktur data lengkap detail acara termasuk teaser video, kru, lokasi, dan jadwal
export interface EventDetail {
  id: number;
  slug: string;
  title: string;
  description: string;
  synopsis_short: string;
  poster_url: string;
  backdrop_url: string;
  director: string;
  cast: CastItem[];
  genre?: string[];
  duration_minutes?: number;
  release_year?: number;
  age_rating?: AgeRating;
  cloudflare_teaser_uid: string | null;
  cloudflare_teaser_token?: string | null;
  cloudflare_teaser_iframe_url?: string | null;
  cloudflare_teaser_playback_url?: string | null;
  venue_name: string;
  venue_address: string;
  city: string;
  event_type: EventType;
  seating_type: SeatingType;
  cinema_partner?: string | null;
  sales_start_at?: string | null;
  sales_end_at?: string | null;
  event_concludes_at?: string | null;
  venues?: EventVenueItem[];
  schedules: ScheduleItem[];
  is_featured?: boolean;
}

// Struktur data satu unit kursi pada denah studio
export interface SeatItem {
  id: number;
  row_label: string;
  grid_column?: number;
  seat_number: number;
  seat_code: string;
  status: SeatStatus;
  seat_type: SeatType;
}

// Struktur data denah kursi lengkap beserta harga tiket untuk jadwal tertentu
export interface ScheduleSeatMap {
  schedule_id: number;
  rows: string[];
  cols: number;
  ticket_price: number;
  formatted_ticket_price?: string;
  vip_ticket_price?: number | null;
  formatted_vip_ticket_price?: string | null;
  seats: SeatItem[];
}

// Parameter filter dan paginasi untuk permintaan daftar acara
export interface EventFilterParams {
  city?: string;
  event_type?: EventType | 'all';
  search?: string;
  page?: number;
}

// Struktur item opsi format acara beserta total jumlah acaranya
export interface EventFormatItem {
  value: EventType;
  label: string;
  total_events: number;
}

// Perluasan metadata paginasi yang menyertakan opsi filter kota dan format tersedia
export interface EventsPaginationMeta extends PaginationMeta {
  available_cities?: string[];
  available_formats?: EventFormatItem[];
}

// Struktur hasil akhir daftar acara terpaginasi beserta metadatanya
export interface PaginatedEventsResult {
  events: EventSummary[];
  meta: EventsPaginationMeta;
}
