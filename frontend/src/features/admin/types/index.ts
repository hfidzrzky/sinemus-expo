/**
 * Definisi tipe TypeScript utama untuk domain Admin Sinemus.
 * Mencakup struktur data dashboard, manajemen event & kursi, film VoD & hak akses,
 * audit pesanan, voucher promo, banner beranda, pengguna, QR scanner, dan media Cloudflare.
 */

// Impor tipe event, jenis penataan kursi, tipe/status kursi, dan data venue dari fitur events
import type {
  EventType,
  SeatingType,
  SeatType,
  SeatStatus,
  EventVenueItem,
} from '@/features/events';
// Impor tipe peran pengguna (customer / super_admin) dari fitur auth
import type { UserRole } from '@/features/auth';
// Impor metadata paginasi standar respons API
import type { PaginationMeta } from '@/types/api';

// Ekspor ulang tipe UserRole dan EventVenueItem agar dapat diakses dari gateway domain admin
export type { UserRole, EventVenueItem };

// ---------------------------------------------------------------------------
// 1. Dashboard & Analitik Types
// ---------------------------------------------------------------------------
/** Rentang periode filter statistik dashboard admin. */
export type DashboardPeriod = 'today' | '7d' | '30d' | 'year' | 'custom';

/** Jenis metrik utama yang ditampilkan pada grafik tren dashboard. */
export type DashboardMetricType = 'revenue' | 'event_tickets' | 'film_tickets';

/** Titik data tren pendapatan dan penjualan harian/periodik antara tiket bioskop dan sewa VoD. */
export interface RevenueTrendDataPoint {
  date: string;
  label: string;
  cinema_ticket_revenue: number;
  vod_rental_revenue: number;
  total_revenue: number;
  cinema_tickets_sold?: number;
  vod_rentals_sold?: number;
}

/** Item performa teratas untuk film VoD atau event pemutaran bioskop. */
export interface TopPerformerItem {
  id: number;
  title: string;
  type: 'movie' | 'event';
  poster_url: string | null;
  total_sales_count: number;
  occupancy_rate: number | null;
  gross_revenue: number;
  net_revenue: number;
  formatted_net_revenue: string;
  growth_percentage: number;
}

/** Struktur ringkasan statistik utama pada halaman dashboard admin. */
export interface AdminDashboardStats {
  total_revenue: number;
  formatted_total_revenue: string;
  total_tickets_sold: number;
  active_movies_count: number;
  upcoming_events_count: number;
  average_occupancy_rate: number;
  total_active_vod_rentals: number;
  revenue_trends?: RevenueTrendDataPoint[];
  recent_orders?: AdminOrderItem[];
  top_performers?: TopPerformerItem[];
}

// ---------------------------------------------------------------------------
// 2. Event & Screening Management Types
// ---------------------------------------------------------------------------
/** Struktur data satu jadwal penayangan (showtime) milik sebuah event pada panel admin. */
export interface AdminScheduleItem {
  id: number;
  event_id: number;
  event_venue_id?: number | null;
  venue?: EventVenueItem | null;
  show_time: string;
  ticket_price: number;
  formatted_ticket_price: string;
  vip_ticket_price?: number | null;
  formatted_vip_ticket_price?: string | null;
  total_seats: number;
  available_seats_count: number;
  booked_seats_count: number;
  locked_seats_count?: number;
  checked_in_count?: number;
  booked_count?: number;
  studio_name?: string;
  max_tickets_per_order?: number;
  is_seat_map_locked?: boolean;
  is_active?: boolean;
  locked_reason?: string | null;
  paid_seat_codes?: string[];
  seat_map_config?: BackendSeatMapConfig | null;
}

/** Konfigurasi peta kursi studio sesuai format payload backend Laravel. */
export interface BackendSeatMapConfig {
  rows: number;
  columns: number;
  vip_seats: string[];
  disabled_seats: string[];
  aisle_seats: string[];
  total_capacity?: number;
}

/** Representasi satu kursi individual hasil generate seat map di admin. */
export interface AdminSeatConfig {
  id: number;
  row_label: string;
  seat_number: number;
  seat_code: string;
  status: SeatStatus;
  seat_type: SeatType;
}

/** Struktur data pemeran beserta peran karakternya. */
export interface CastMember {
  actor: string;
  role?: string | null;
}

/** Item pemeran yang dapat berupa nama string langsung atau objek CastMember. */
export type CastItem = string | CastMember;

/** Data lengkap item event pemutaran bioskop untuk kebutuhan daftar dan detail admin. */
export interface AdminEventItem {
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
  release_year?: number | null;
  age_rating?: 'SU' | '13+' | '17+' | '21+';
  cloudflare_teaser_uid: string | null;
  venue_name: string;
  venue_address: string;
  city: string;
  google_maps_url?: string;
  event_type: EventType;
  seating_type: SeatingType;
  cinema_partner?: string;
  target_screening_month?: string;
  sales_start_at?: string | null;
  sales_end_at?: string | null;
  event_concludes_at?: string | null;
  is_published: boolean;
  is_active?: boolean;
  is_featured: boolean;
  earliest_show_time?: string;
  starting_price?: number;
  formatted_starting_price?: string;
  total_capacity: number;
  total_booked: number;
  total_locked?: number;
  occupancy_rate: number;
  metrics?: {
    total_schedules: number;
    total_seats_capacity: number;
    total_tickets_sold: number;
    total_seats_locked?: number;
    occupancy_percentage: number;
    formatted_occupancy: string;
  };
  venues?: EventVenueItem[];
  schedules: AdminScheduleItem[];
  created_at: string;
}

/** Nama tab aktif pada form pembuatan/penyuntingan event. */
export type EventFormTab = 'info' | 'venue' | 'schedules' | 'seatmap';

/** Konfigurasi state peta kursi studio pada editor interaktif frontend. */
export interface StudioSeatMapConfig {
  rows: number;
  columns: number;
  disabledSeats: string[];
  vipSeats: string[];
  aisleColumns: number[];
  aisleSeats?: string[];
  vipPriceSurcharge?: number;
  totalCapacity: number;
  isLocked?: boolean;
  lockedReason?: string | null;
  paidSeatCodes?: string[];
}

/** Input data satu slot jadwal penayangan pada form event admin. */
export interface ShowtimeSlotInput {
  id?: number;
  client_uid?: string;
  studio_name: string;
  show_time: string;
  ticket_price: number;
  vip_ticket_price?: number | null;
  total_seats: number;
  max_tickets_per_order?: number;
  is_seat_map_locked?: boolean;
  is_active?: boolean;
  locked_reason?: string | null;
  paid_seat_codes?: string[];
  seat_map_config?: BackendSeatMapConfig;
}

/** Input data satu lokasi venue beserta daftar jadwalnya pada form multi-venue event. */
export interface EventVenueFormInput {
  id?: number;
  client_uid?: string;
  venue_name: string;
  cinema_partner?: string;
  city: string;
  venue_address: string;
  google_maps_url?: string;
  schedules?: ShowtimeSlotInput[];
}

/** Payload permintaan untuk membuat event pemutaran bioskop baru. */
export interface CreateEventPayload {
  title: string;
  slug?: string;
  description: string;
  synopsis_short: string;
  poster_url: string | null;
  poster_path?: string | null;
  backdrop_url: string | null;
  backdrop_path?: string | null;
  director: string;
  cast: CastItem[];
  genre: string[];
  duration_minutes: number;
  release_year: number;
  age_rating: 'SU' | '13+' | '17+' | '21+';
  cloudflare_teaser_uid?: string | null;
  venue_name: string;
  venue_address: string;
  city: string;
  google_maps_url?: string;
  event_type: EventType;
  seating_type: SeatingType;
  cinema_partner?: string;
  target_screening_month?: string;
  sales_start_at?: string | null;
  sales_end_at?: string | null;
  event_concludes_at?: string | null;
  is_published?: boolean;
  is_active?: boolean;
  is_featured?: boolean;
  venues?: EventVenueFormInput[];
  schedules?: ShowtimeSlotInput[];
}

/** Payload pembaruan sebagian data event yang sudah ada. */
export type UpdateEventPayload = Partial<CreateEventPayload>;

/** Payload untuk menambahkan jadwal penayangan baru ke event tertentu. */
export interface CreateSchedulePayload {
  show_time: string;
  ticket_price: number;
  total_seats: number;
  studio_name?: string;
  max_tickets_per_order?: number;
}

/** Payload permintaan untuk menghasilkan konfigurasi kursi pada suatu jadwal. */
export interface GenerateSeatMapPayload {
  rows: number;
  columns: number;
  disabled_seats?: string[];
  vip_seats?: string[];
  aisle_columns?: number[];
}

// ---------------------------------------------------------------------------
// 3. Movie VoD & Entitlement Types
// ---------------------------------------------------------------------------
/** Struktur data lengkap item film VoD dalam katalog manajemen admin. */
export interface AdminMovieItem {
  id: number;
  slug: string;
  title: string;
  synopsis: string;
  synopsis_short?: string;
  synopsis_full?: string;
  director: string;
  cast: CastItem[];
  genre: string[];
  release_year: number;
  duration_minutes: number;
  age_rating: 'SU' | '13+' | '17+' | '21+';
  poster_url: string;
  backdrop_url: string;
  look_films?: string[];
  cloudflare_video_uid: string;
  cloudflare_trailer_uid?: string | null;
  stream_status: 'ready' | 'processing' | 'error';
  access_model: 'rental' | 'free';
  rental_price: number;
  formatted_rental_price: string;
  active_rental_duration_hours: number;
  is_published: boolean;
  is_featured: boolean;
  active_rentals_count: number;
  created_at: string;
}

/** Nama tab aktif pada form pembuatan/penyuntingan film VoD. */
export type MovieFormTab = 'metadata' | 'pricing' | 'media' | 'stream' | 'looks' | 'curation';

/** Payload permintaan untuk menambahkan film VoD baru ke katalog. */
export interface CreateMoviePayload {
  title: string;
  slug?: string;
  synopsis: string;
  synopsis_short?: string;
  synopsis_full?: string;
  director: string;
  cast: CastItem[];
  genre: string[];
  release_year: number;
  duration_minutes: number;
  age_rating: 'SU' | '13+' | '17+' | '21+';
  poster_url: string;
  backdrop_url: string;
  look_films?: string[];
  cloudflare_video_uid: string;
  cloudflare_trailer_uid?: string | null;
  access_model: 'rental' | 'free';
  rental_price: number;
  active_rental_duration_hours?: number;
  is_published?: boolean;
  is_featured?: boolean;
}

/** Payload pembaruan sebagian data film VoD. */
export type UpdateMoviePayload = Partial<CreateMoviePayload>;

/** Data satu baris hak akses sewa film (entitlement) milik pengguna. */
export interface AdminMovieAccessItem {
  id: number;
  user_id: number;
  user_email: string;
  user_name: string;
  movie_id: number;
  movie_title: string;
  rental_expires_at: string;
  access_status: 'active' | 'revoked' | 'expired';
  granted_by_admin_name?: string;
  admin_notes?: string | null;
  created_at: string;
}

/** Ringkasan jumlah hak akses film berdasarkan statusnya. */
export interface MovieAccessSummary {
  total: number;
  active: number;
  expired: number;
  revoked: number;
}

/** Metadata paginasi daftar hak akses film beserta ringkasan status. */
export interface MovieAccessMeta extends PaginationMeta {
  summary?: MovieAccessSummary;
}

/** Struktur hasil query daftar hak akses film beserta metadata dan waktu server. */
export interface AdminMovieAccessResult {
  items: AdminMovieAccessItem[];
  meta: MovieAccessMeta;
  server_time: string;
}

/** Payload untuk memberikan akses sewa film secara manual oleh admin. */
export interface GrantMovieAccessPayload {
  user_id: number;
  movie_id: number;
  duration_hours: number;
  admin_notes?: string | null;
}

/** Respons API setelah admin berhasil memberikan akses sewa film manual. */
export interface GrantMovieAccessResponse {
  access_id: number;
  user_email: string;
  movie_title: string;
  rental_expires_at: string;
  access_status: 'active';
}

/** Payload untuk mencabut hak akses sewa film pengguna beserta alasannya. */
export interface RevokeMovieAccessPayload {
  revoke_reason: 'refund' | 'violation' | 'system_error' | 'manual_admin';
  admin_notes?: string | null;
}

// ---------------------------------------------------------------------------
// 4. Order & Financial Audit Types
// ---------------------------------------------------------------------------
/** Struktur ringkasan satu transaksi/pesanan (tiket bioskop atau sewa VoD) di tabel audit order. */
export interface AdminOrderItem {
  order_id: string;
  order_type: 'ticket' | 'movie_rental';
  user_email: string;
  user_name: string;
  user_phone?: string;
  buyer_name?: string;
  buyer_email?: string;
  item_title: string;
  gross_amount: number;
  discount_amount: number;
  net_amount: number;
  payment_status: 'pending' | 'paid' | 'expired' | 'failed';
  payment_type?: string;
  paid_at: string | null;
  created_at: string;
  seat_codes?: string[];
  venue_name?: string;
  show_time?: string;
  checkin_status?: 'pending' | 'checked_in' | null;
}

/** Snapshot informasi pembeli pada detail transaksi admin. */
export interface AdminOrderBuyerSnapshot {
  user_id: number;
  name: string;
  email: string;
  phone_number?: string | null;
  is_phone_locked?: boolean;
  birth_date?: string | null;
}

/** Snapshot detail item yang dibeli (tiket event atau sewa film VoD) pada detail transaksi. */
export interface AdminOrderItemDetailsSnapshot {
  event_id?: number | null;
  event_title?: string;
  seating_type?: 'assigned_seating' | 'general_admission' | string;
  venue_name?: string;
  venue_address?: string;
  city?: string;
  studio_name?: string;
  show_time?: string | null;
  ticket_code?: string | null;
  ticket_quantity?: number;
  qr_hash?: string | null;
  seats?: string[];
  checkin_status?: string;
  checkin_at?: string | null;
  movie_id?: number;
  movie_title?: string;
  duration_minutes?: number | null;
  poster_url?: string | null;
  access_status?: string;
  rental_start_at?: string | null;
  rental_expires_at?: string | null;
}

/** Snapshot rincian finansial transaksi termasuk harga kotor, diskon, bersih, dan voucher terkait. */
export interface AdminOrderFinancialsSnapshot {
  gross_amount: number;
  discount_amount: number;
  net_amount: number;
  formatted_gross_amount?: string;
  formatted_discount_amount?: string;
  formatted_net_amount?: string;
  voucher?: {
    id: number;
    code: string;
    discount_type: string;
    discount_value: number;
  } | null;
}

/** Snapshot log audit pembayaran dan riwayat pemindaian check-in e-tiket. */
export interface AdminOrderAuditLogsSnapshot {
  payment_gateway?: string;
  payment_type?: string | null;
  snap_token?: string | null;
  checkin_history?: Array<{
    scanned_by: string;
    scanned_at: string;
    device_info?: string | null;
  }>;
}

/** Detail lengkap satu pesanan untuk modal/drawer inspeksi transaksi di panel admin. */
export interface AdminOrderDetail extends AdminOrderItem {
  user_birth_date?: string | null;
  is_phone_locked?: boolean;
  midtrans_transaction_id?: string;
  voucher_code?: string | null;
  ticket_code?: string | null;
  seating_type?: 'assigned_seating' | 'general_admission' | string;
  ticket_quantity?: number;
  unit_price?: number;
  checkin_status?: 'pending' | 'checked_in' | null;
  checkin_time?: string | null;
  access_duration_hours?: number;
  access_status?: 'active' | 'expired' | 'inactive' | string;
  snap_token?: string | null;

  // Domain Snapshot sub-objects (sinkron dengan response Laravel Resource)
  buyer?: AdminOrderBuyerSnapshot;
  item_details?: AdminOrderItemDetailsSnapshot;
  financials?: AdminOrderFinancialsSnapshot;
  audit_logs?: AdminOrderAuditLogsSnapshot;
}

/** Parameter filter dan paginasi untuk daftar transaksi pesanan admin. */
export interface AdminOrdersFilterParams {
  type?: 'all' | 'ticket' | 'movie_rental';
  status?: 'all' | 'pending' | 'paid' | 'expired' | 'failed';
  search?: string;
  start_date?: string;
  end_date?: string;
  page?: number;
  per_page?: number;
}

/** Payload permintaan pengiriman ulang notifikasi e-tiket atau akses film. */
export interface ResendNotificationPayload {
  channel?: 'all' | 'email' | 'whatsapp';
}

/** Respons API setelah notifikasi transaksi berhasil dikirim ulang. */
export interface ResendNotificationResponse {
  order_id: string;
  channel: string;
  sent_to: {
    email?: string;
    phone?: string;
  };
  sent_at: string;
}

// ---------------------------------------------------------------------------
// 5. Voucher & Promo Code Types
// ---------------------------------------------------------------------------
/** Jenis promo: diskon langsung atau menggunakan kode voucher. */
export type PromoType = 'direct_discount' | 'voucher_code';
/** Status siklus hidup voucher promo untuk filter dan badge tampilan. */
export type VoucherStatus =
  'all' | 'active' | 'scheduled' | 'expired' | 'exhausted' | 'inactive' | 'archived';

/** Struktur data satu voucher atau promo diskon di manajemen voucher admin. */
export interface AdminVoucherItem {
  id: number;
  promo_type?: PromoType;
  name?: string | null;
  code: string;
  max_uses_per_user?: number | null;
  discount_type: 'percentage' | 'fixed_amount' | 'fixed' | 'slashed_price';
  discount_value: number;
  max_discount_amount?: number | null;
  max_discount?: number | null;
  min_transaction_amount?: number;
  min_purchase?: number;
  target_item?: 'all' | 'tickets_only' | 'vod_only';
  item_type?: 'all' | 'ticket' | 'movie_rental';
  item_type_label?: string;
  scope_type?: 'all' | 'event' | 'movie' | 'tickets_only' | 'vod_only';
  event_id?: number | null;
  event_title?: string | null;
  movie_id?: number | null;
  movie_title?: string | null;
  quota?: number;
  quota_total?: number;
  used_quota?: number;
  quota_used?: number;
  quota_remaining?: number;
  usage_percentage?: number;
  valid_from: string;
  valid_until: string;
  is_active: boolean;
  is_scheduled?: boolean;
  is_expired?: boolean;
  is_exhausted?: boolean;
  is_archived?: boolean;
  status?: VoucherStatus;
  deleted_at?: string | null;
  formatted_discount?: string;
  formatted_min_purchase?: string;
  formatted_max_discount?: string | null;
}

/** Payload permintaan pembuatan voucher atau promo diskon baru. */
export interface CreateVoucherPayload {
  code?: string;
  promo_type?: PromoType;
  name?: string | null;
  max_uses_per_user?: number | null;
  discount_type: 'percentage' | 'fixed_amount' | 'slashed_price';
  discount_value: number;
  max_discount_amount?: number | null;
  min_transaction_amount?: number;
  target_item: 'all' | 'tickets_only' | 'vod_only';
  scope_type?: 'all' | 'event' | 'movie' | 'tickets_only' | 'vod_only';
  event_id?: number | null;
  movie_id?: number | null;
  quota?: number;
  valid_from: string;
  valid_until: string;
  is_active: boolean;
}

/** Payload pembaruan sebagian data voucher yang sudah ada. */
export type UpdateVoucherPayload = Partial<CreateVoucherPayload>;

// ---------------------------------------------------------------------------
// 6. Hero Banner Management Types
// ---------------------------------------------------------------------------
/** Mode tampilan visual banner pada hero slider beranda. */
export type AdminBannerDisplayMode =
  'spotlight' | 'rich_content' | 'image_only' | 'movie_spotlight' | 'sorotan';

/** Struktur data satu item hero banner pada daftar manajemen banner admin. */
export interface AdminBannerItem {
  id: number;
  title: string;
  subtitle: string;
  badge_text: string | null;
  age_rating?: string | null;
  genre?: string | null;
  release_year?: number | null;
  duration_minutes?: number | null;
  image_url: string;
  display_mode: AdminBannerDisplayMode;
  link_type: 'event' | 'movie' | 'url';
  target_identifier?: string;
  movie_id?: number | null;
  movie_slug?: string | null;
  movie_title?: string | null;
  event_id?: number | null;
  event_slug?: string | null;
  event_title?: string | null;
  target_url?: string | null;
  button_text: string;
  order_priority: number;
  is_active: boolean;
}

/** Payload permintaan pembuatan hero banner baru. */
export interface CreateBannerPayload {
  title: string;
  subtitle: string;
  badge_text: string | null;
  age_rating?: string | null;
  genre?: string | null;
  release_year?: number | null;
  duration_minutes?: number | null;
  image_url: string;
  display_mode: AdminBannerDisplayMode;
  link_type: 'event' | 'movie' | 'url';
  target_identifier?: string;
  movie_id?: number | null;
  event_id?: number | null;
  target_url?: string | null;
  button_text: string;
  order_priority: number;
  is_active: boolean;
}

/** Payload pembaruan sebagian konfigurasi hero banner. */
export type UpdateBannerPayload = Partial<CreateBannerPayload>;

/** Payload untuk mengatur ulang urutan prioritas tampilnya banner. */
export interface ReorderBannersPayload {
  items?: Array<{ id: number; order_priority: number }>;
  banner_ids?: number[];
}

// ---------------------------------------------------------------------------
// 7. Users & Access Management Types
// ---------------------------------------------------------------------------
/** Ringkasan metrik total pengguna, super admin, dan status penguncian nomor telepon. */
export interface AdminUsersSummary {
  total_users: number;
  super_admin_count: number;
  locked_phone_count: number;
  customer_count: number;
}

/** Data ringkas pengguna yang ditampilkan pada tabel manajemen user admin. */
export interface AdminUserListItem {
  id: number;
  name: string;
  email: string;
  avatar_url?: string | null;
  role: UserRole;
  phone_number: string | null;
  is_phone_locked: boolean;
  birth_date: string | null;
  age?: number | null;
  is_profile_completed?: boolean;
  total_ticket_orders_count?: number;
  paid_ticket_orders_count?: number;
  total_movie_orders_count?: number;
  paid_movie_orders_count?: number;
  total_paid_transactions?: number;
  total_orders_count: number;
  last_login_at?: string | null;
  created_at: string;
}

/** Riwayat transaksi tiket terbaru milik seorang pengguna pada detail user admin. */
export interface AdminUserRecentTicket {
  id: number;
  order_id: string;
  event_title: string;
  event_slug?: string;
  ticket_code: string | null;
  ticket_quantity: number;
  gross_amount: number;
  net_amount: number;
  payment_status: 'pending' | 'paid' | 'expired' | 'failed' | string;
  checkin_status: string;
  paid_at: string | null;
  created_at: string;
}

/** Riwayat transaksi sewa film terbaru milik seorang pengguna pada detail user admin. */
export interface AdminUserRecentMovie {
  id: number;
  order_id: string;
  movie_title: string;
  movie_slug?: string;
  gross_amount: number;
  net_amount: number;
  payment_status: 'pending' | 'paid' | 'expired' | 'failed' | string;
  paid_at: string | null;
  created_at: string;
}

/** Data akses sewa film VoD yang sedang aktif dimiliki seorang pengguna. */
export interface AdminUserActiveMovieAccess {
  id: number;
  movie_id: number;
  movie_title: string;
  movie_slug?: string;
  rental_start_at: string;
  rental_expires_at: string;
  remaining_hours: number;
  access_status: string;
}

/** Item riwayat pesanan gabungan terbaru milik pengguna. */
export interface AdminUserRecentOrder {
  order_id: string;
  order_type: 'ticket' | 'movie_rental';
  item_title: string;
  net_amount: number;
  payment_status: 'pending' | 'paid' | 'expired' | 'failed' | string;
  created_at: string;
}

/** Detail lengkap profil pengguna beserta riwayat transaksi dan akses film aktifnya. */
export interface AdminUserDetail extends AdminUserListItem {
  google_id_masked?: string | null;
  recent_orders: AdminUserRecentOrder[];
  recent_ticket_transactions: AdminUserRecentTicket[];
  recent_movie_transactions: AdminUserRecentMovie[];
  active_movie_access: AdminUserActiveMovieAccess[];
  updated_at?: string;
}

/** Parameter filter dan paginasi untuk pencarian daftar pengguna admin. */
export interface AdminUsersFilterParams {
  search?: string;
  role?: 'all' | 'customer' | 'super_admin';
  phone_locked?: 'all' | 'locked' | 'unlocked';
  is_phone_locked?: boolean;
  page?: number;
  per_page?: number;
}

/** Payload perubahan peran pengguna (customer <-> super_admin) beserta catatan admin. */
export interface UpdateUserRolePayload {
  role: UserRole;
  admin_notes?: string;
}

// ---------------------------------------------------------------------------
// 8. Mobile QR Scanner Types
// ---------------------------------------------------------------------------
/** Status gerbang check-in untuk satu sesi penayangan pada scanner venue. */
export type ScannerGateStatus = 'open_now' | 'upcoming' | 'closing_soon';

/** Statistik kapasitas dan progres check-in suatu jadwal penayangan. */
export interface ScannerScheduleStats {
  total_seats: number;
  tickets_sold: number;
  checked_in_count: number;
  pending_checkin_count: number;
}

/** Item sesi penayangan yang dapat dipilih operator pada mobile QR scanner. */
export interface ScannerSessionItem {
  id: number;
  event_id: number;
  event_title: string;
  event_slug: string;
  poster_url: string | null;
  venue_name: string;
  city: string;
  cinema_partner?: string | null;
  studio_name: string;
  show_time: string;
  ticket_price: number;
  gate_status: ScannerGateStatus;
  total_seats: number;
  tickets_sold: number;
  checked_in_count: number;
  pending_checkin_count: number;
  occupancy_rate: number;
}

/** Parameter filter pencarian sesi jadwal pada QR scanner. */
export interface ScannerSessionsFilterParams {
  scope?: 'all' | 'today' | 'upcoming';
  search?: string;
}

/** Informasi ketidakcocokan sesi ketika tiket dipindai pada jadwal/studio yang salah. */
export interface WrongSessionInfo {
  expected_schedule_id?: number;
  actual_schedule_id?: number;
  actual_schedule?: {
    event_title: string;
    venue_name: string;
    studio_name: string;
    show_time?: string;
    formatted_show_time?: string;
  };
}

/** Informasi detail ketika tiket terdeteksi sudah pernah melakukan check-in sebelumnya. */
export interface DuplicateCheckinInfo {
  scannedAt?: string;
  gatekeeper?: string;
  buyerName?: string;
  seatCodes?: string[];
  ticketCode?: string;
  ticketQuantity?: number;
}

/** Payload validasi QR e-tiket yang dikirim dari scanner ke backend. */
export interface TicketValidationPayload {
  qr_hash: string;
  schedule_id?: number | null;
  strict_schedule?: boolean;
  bypass_early_window?: boolean;
  device_info: string;
}

/** Respons hasil validasi e-tiket yang berhasil check-in beserta statistik terbaru jadwal. */
export interface TicketValidationResponse {
  ticket_code: string;
  event_title: string;
  buyer_name: string;
  seating_type: SeatingType;
  ticket_quantity: number;
  seat_codes: string[] | null;
  checkin_status: 'checked_in';
  scanned_at: string;
  schedule_id?: number | null;
  show_time?: string | null;
  venue_name?: string;
  studio_name?: string;
  schedule_stats?: ScannerScheduleStats | null;
}

/** Status hasil pemindaian QR pada antarmuka scanner venue. */
export type ScannerResultStatus = 'idle' | 'success' | 'duplicate' | 'wrong_session' | 'invalid';

/** Struktur hasil pemindaian QR lengkap untuk ditampilkan pada kartu hasil scanner. */
export interface ScannerScanResult {
  status: ScannerResultStatus;
  message: string;
  ticket?: TicketValidationResponse;
  rawHash?: string;
  timestamp: string;
  errorCode?: string;
  httpStatus?: number;
  duplicateInfo?: DuplicateCheckinInfo;
  wrongSessionInfo?: WrongSessionInfo;
}

/** Item riwayat check-in terbaru pada sesi scanner yang sedang aktif. */
export interface ScannerRecentCheckinItem {
  id: string;
  ticket_code: string;
  buyer_name: string;
  seat_codes: string[] | null;
  ticket_quantity: number;
  scanned_at: string;
  studio_name?: string;
}

// ---------------------------------------------------------------------------
// 9. Cloudflare Media Integration Types
// ---------------------------------------------------------------------------
/** Metadata status dan pemutaran video dari Cloudflare Stream. */
export interface StreamVideoMetadata {
  uid: string;
  status: 'ready' | 'queued' | 'inprogress' | 'error' | string;
  is_ready: boolean;
  duration_seconds: number;
  formatted_duration: string;
  require_signed_urls?: boolean;
  preview_token?: string | null;
  thumbnail_url: string;
  preview_iframe_url: string;
  playback_hls_url?: string;
  meta?: {
    width?: number;
    height?: number;
    size_bytes?: number;
  };
  created_at?: string;
}

/** Payload permintaan verifikasi UID video pada Cloudflare Stream. */
export interface VerifyStreamUidPayload {
  uid: string;
}

/** Respons URL direct upload untuk mengunggah gambar langsung ke Cloudflare Images. */
export interface CloudflareDirectUploadResponse {
  image_id: string;
  upload_url: string;
  delivery_url: string;
}

// Ekspor ulang seluruh tipe konfigurasi pengaturan sistem
export * from './settings.types';
