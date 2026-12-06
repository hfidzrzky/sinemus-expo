/// <reference types="vite/client" />
/**
 * Deklarasi Tipe Lingkungan Vite (`vite-env.d.ts`)
 * Menyediakan definisi tipe TypeScript untuk variabel lingkungan (`import.meta.env`)
 * yang digunakan di seluruh aplikasi frontend Sinemus.
 */

/**
 * Daftar variabel lingkungan kustom berawalan `VITE_` yang diekspos ke kode klien.
 */
interface ImportMetaEnv {
  /** Mengaktifkan interceptor MSW jika bernilai `'true'` */
  readonly VITE_ENABLE_MOCK?: string;
  /** URL dasar endpoint backend API Sinemus */
  readonly VITE_API_BASE_URL?: string;
  /** Client key publik Midtrans Snap untuk jendela pembayaran */
  readonly VITE_MIDTRANS_CLIENT_KEY?: string;
  /** Client ID Google OAuth2 untuk login satu-ketukan */
  readonly VITE_GOOGLE_CLIENT_ID?: string;
}

/**
 * Augmentasi interface global `ImportMeta` milik Vite agar mengenali `ImportMetaEnv`.
 */
interface ImportMeta {
  /** Objek environment read-only yang disuntikkan oleh Vite saat build/dev */
  readonly env: ImportMetaEnv;
}
