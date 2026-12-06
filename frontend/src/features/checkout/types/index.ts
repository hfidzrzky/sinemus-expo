/**
 * Checkout & Payment Domain Types
 * Sinkron 100% dengan contracts/checkout.contract.json
 * Mendefinisikan tipe payload, respons API transaksi tiket & VoD, serta antarmuka global Midtrans Snap SDK.
 */

// Payload permintaan reservasi/penguncian kursi atau kuota general admission
export interface ReserveSeatsPayload {
  schedule_id: number;
  seat_ids?: number[];
  quantity?: number;
  voucher_code?: string | null;
}

// Respons data reservasi kursi termasuk order_id, token Midtrans Snap, rincian biaya, dan batas waktu kedaluwarsa
export interface ReserveSeatsResponseData {
  order_id: string;
  snap_token: string;
  event_title: string;
  locked_seats: string[];
  gross_amount: number;
  service_fee?: number;
  discount_amount: number;
  net_amount: number;
  expires_at: string;
}

// Payload permintaan validasi dan perhitungan diskon kode voucher
export interface ApplyVoucherPayload {
  voucher_code: string;
  gross_amount: number;
  item_type: 'ticket' | 'movie_rental';
  event_id?: number | null;
  movie_id?: number | null;
}

// Respons hasil penerapan voucher beserta nominal diskon dan harga bersih akhir
export interface ApplyVoucherResponseData {
  code: string;
  discount_amount: number;
  net_amount: number;
  description: string;
}

// Payload opsional saat melakukan sewa film VoD
export interface RentMoviePayload {
  voucher_code?: string | null;
}

// Respons pembuatan transaksi sewa film VoD beserta durasi akses dan snap token
export interface RentMovieResponseData {
  order_id: string; // Format: SNM-VOD-2026-XXXX
  snap_token: string;
  movie_title: string;
  gross_amount: number;
  discount_amount: number;
  net_amount: number;
  rental_duration_hours: number;
}

// Tahapan siklus antarmuka proses pembayaran Midtrans Snap di sisi klien
export type PaymentStage =
  'idle' | 'opening' | 'awaiting_customer' | 'verifying' | 'settled' | 'pending' | 'failed';

// Status transaksi final/berjalan yang tercatat pada database backend
export type PaymentStatus = 'pending' | 'paid' | 'expired' | 'failed' | 'cancelled';

// Respons pengecekan status pembayaran pesanan dari backend
export interface PaymentStatusResponseData {
  order_id: string;
  item_type: 'ticket' | 'movie_rental';
  status: PaymentStatus;
  payment_type: string | null;
  paid_at: string | null;
}

// Struktur objek hasil transaksi yang dikembalikan oleh callback Midtrans Snap
export interface MidtransSnapResult {
  order_id: string;
  status_code: string;
  transaction_status: string;
  fraud_status?: string;
  payment_type?: string;
  gross_amount?: string;
  finish_redirect_url?: string;
  pdf_url?: string;
}

// Kumpulan callback opsional saat memicu popup pembayaran `window.snap.pay`
export interface MidtransSnapCallbacks {
  onSuccess?: (result: MidtransSnapResult) => void;
  onPending?: (result: MidtransSnapResult) => void;
  onError?: (result: MidtransSnapResult) => void;
  onClose?: () => void;
}

// Deklarasi global agar TypeScript mengenali objek `window.snap` yang disuntikkan oleh skrip Midtrans Snap.js
declare global {
  interface Window {
    snap?: {
      pay: (token: string, callbacks?: MidtransSnapCallbacks) => void;
      embed?: (token: string, options: { embedId: string } & MidtransSnapCallbacks) => void;
    };
  }
}
