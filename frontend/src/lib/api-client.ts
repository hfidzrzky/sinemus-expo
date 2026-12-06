/**
 * Klien HTTP Utama Aplikasi (`api-client.ts`)
 * Mengonfigurasi instance Axios terpusat untuk komunikasi dengan backend API Sinemus,
 * penyuntikan token Sanctum Bearer otomatis, penanganan sesi kedaluwarsa (401),
 * serta normalisasi error ke kelas `ApiError`.
 */

// Pustaka HTTP client Axios beserta tipe error dan konfigurasi request internal
import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
// Tipe amplop respons error standar dari backend Laravel
import type { ApiErrorResponse } from '@/types/api';
// Utilitas terpusat untuk membaca dan membersihkan token autentikasi
import { tokenStorage } from '@/lib/token-storage';
// Helper untuk mengekstrak durasi rate limit dan menerjemahkan error menjadi pesan ramah pengguna
import { extractRetryAfterSeconds, getFriendlyErrorMessage } from '@/lib/error-formatter';

/** URL dasar API backend dari environment Vite dengan fallback proxy lokal `/api/v1` */
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api/v1';

/**
 * Axios instance dengan base URL dan default headers untuk API Sinemus.
 *
 * Konfigurasi:
 * - baseURL: dari VITE_API_BASE_URL env var (fallback ke /api/v1 untuk proxy)
 * - Content-Type: application/json (standar Laravel API)
 * - Accept: application/json (trigger JSON response dari Laravel)
 * - timeout: 15 detik (toleransi untuk koneksi lambat)
 */
export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
  timeout: 15000,
});

// ---------------------------------------------------------------------------
// Request Interceptor: Attach Sanctum Bearer Token
//
// Membaca token dari tokenStorage (centralized) — bukan langsung dari localStorage.
// Token disertakan sebagai Authorization header pada setiap request.
// ---------------------------------------------------------------------------
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

/**
 * Representasi baku error API pada platform Sinemus (SSOT).
 * Membawa metadata status HTTP, durasi retry-after (jika rate limited), dan error code.
 */
export class ApiError extends Error {
  /** Kode status HTTP respons dari server */
  public readonly status: number;
  /** Sisa waktu tunggu (detik) bila terkena pembatasan laju HTTP 429 */
  public readonly retryAfter?: number;
  /** Kode error internal Axios/jaringan jika tersedia */
  public readonly code?: string;
  /** Payload mentah respons error dari server untuk keperluan inspeksi lanjutan */
  public readonly rawData?: unknown;

  /**
   * Membuat instance `ApiError` terstandarisasi dari hasil normalisasi interceptor.
   */
  constructor(
    message: string,
    status = 500,
    retryAfter?: number,
    code?: string,
    rawData?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.retryAfter = retryAfter;
    this.code = code;
    this.rawData = rawData;
  }
}

// ---------------------------------------------------------------------------
// Response Interceptor: Error Normalization & Session Expiry Guard
//
// - HTTP 401: token expired atau invalid → bersihkan storage via tokenStorage
//   (bukan direct localStorage) agar konsisten dengan tokenStorage contract.
//   AuthContext akan mendeteksi tokenStorage kosong saat re-render berikutnya.
// - Error lain: normalisasi pesan error ke ApiError dengan metadata lengkap.
// ---------------------------------------------------------------------------
apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorResponse>) => {
    if (error.response?.status === 401) {
      // Bersihkan credential via tokenStorage — satu titik akses
      tokenStorage.clear();
      if (typeof window !== 'undefined') {
        // Siarkan event global agar AuthContext segera mereset state pengguna
        window.dispatchEvent(new CustomEvent('sinemus:auth:session-expired'));
      }
    }

    const friendlyErrorMessage = getFriendlyErrorMessage(error);
    const retryAfter = extractRetryAfterSeconds(error) ?? undefined;
    const status = error.response?.status ?? 500;
    const code = error.code;
    const rawData = error.response?.data;

    return Promise.reject(new ApiError(friendlyErrorMessage, status, retryAfter, code, rawData));
  }
);

/** Ekspor default instance `apiClient` untuk kemudahan impor langsung */
export default apiClient;
