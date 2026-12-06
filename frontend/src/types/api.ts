/**
 * Definisi Tipe Amplop Respons API Standar (`api.ts`)
 * Standard API Response Envelope Types:
 * Sinkron 100% dengan standar envelope Sinemus Screen (Expo Edition)
 * untuk respons sukses, respons error validasi, dan metadata paginasi.
 */

/**
 * Struktur amplop standar untuk seluruh respons API yang berhasil.
 * @template T - Tipe payload utama pada properti `data`.
 */
export interface ApiResponse<T> {
  /** Penanda keberhasilan eksekusi permintaan */
  success: boolean;
  /** Pesan ringkas hasil operasi dari server */
  message: string;
  /** Payload data utama respons */
  data: T;
  /** Stempel waktu server berformat ISO-8601 (SSOT perhitungan waktu) */
  server_time: string;
}

/**
 * Struktur amplop standar untuk respons error dari backend Laravel.
 */
export interface ApiErrorResponse {
  /** Selalu `false` untuk menandakan permintaan gagal */
  success: false;
  /** Pesan error umum yang dikirimkan oleh server */
  message: string;
  /** Daftar pesan error validasi per nama field (opsional, khusus HTTP 422) */
  errors?: Record<string, string[]>;
  /** Stempel waktu server saat error terjadi (opsional) */
  server_time?: string;
}

/**
 * Metadata paginasi standar Laravel untuk endpoint daftar data.
 */
export interface PaginationMeta {
  /** Nomor halaman aktif saat ini */
  current_page: number;
  /** Indeks item pertama pada halaman ini (`null` jika kosong) */
  from: number | null;
  /** Nomor halaman terakhir yang tersedia */
  last_page: number;
  /** Jumlah maksimal item per halaman */
  per_page: number;
  /** Indeks item terakhir pada halaman ini (`null` jika kosong) */
  to: number | null;
  /** Total keseluruhan item di seluruh halaman */
  total: number;
}

/**
 * Struktur amplop respons API untuk data koleksi yang terpaginasi.
 * @template T - Tipe item di dalam array `data`.
 * @template M - Tipe metadata paginasi (default `PaginationMeta`).
 */
export interface PaginatedApiResponse<T, M = PaginationMeta> {
  /** Penanda keberhasilan pengambilan data terpaginasi */
  success: boolean;
  /** Pesan ringkas hasil query dari server */
  message: string;
  /** Daftar item pada halaman yang diminta */
  data: T[];
  /** Informasi navigasi halaman dan total item */
  meta: M;
  /** Stempel waktu server berformat ISO-8601 */
  server_time: string;
}
