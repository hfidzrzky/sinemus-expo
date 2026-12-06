/**
 * @file RateLimitAlertBanner.tsx
 * Berkas ini mendefinisikan komponen banner peringatan saat batas frekuensi permintaan (HTTP 429 Rate Limit) tercapai.
 * Menampilkan hitung mundur sisa detik cooldown agar pengguna memahami masa jeda pengamanan dan menghindari spam klik.
 */

// Mengimpor React untuk deklarasi tipe komponen JSX
import React from 'react';
// Mengimpor ikon jam untuk indikator masa tunggu cooldown dari lucide-react
import { Clock } from 'lucide-react';

/**
 * Properti (props) untuk komponen RateLimitAlertBanner.
 */
export interface RateLimitAlertBannerProps {
  /**
   * Sisa detik cooldown. Jika <= 0, banner tidak akan dirender.
   */
  cooldownSeconds: number;
  /**
   * Nama aksi yang sedang dibatasi (contoh: "ekstraksi karcis", "pemesanan tiket", "pencarian data").
   * Default: "permintaan".
   */
  actionName?: string;
  /**
   * ClassName opsional untuk custom layout styling.
   */
  className?: string;
}

/**
 * Komponen Banner Reusable untuk Menampilkan Status Cooldown Rate Limit (SRP).
 * Memberikan visibilitas waktu tunggu yang jelas, menenangkan pengguna, dan mencegah spam klik.
 */
export function RateLimitAlertBanner({
  cooldownSeconds,
  actionName = 'permintaan',
  className = '',
}: RateLimitAlertBannerProps): React.JSX.Element | null {
  // Jangan merender banner apabila durasi cooldown sudah habis
  if (cooldownSeconds <= 0) return null;

  return (
    // Kontainer peringatan dengan role alert untuk aksesibilitas pembaca layar
    <div
      role="alert"
      className={`flex items-center gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-300 transition-all ${className}`}
    >
      {/* Ikon jam beranimasi pulse sebagai penanda waktu jeda */}
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-amber-500/20 text-amber-400">
        <Clock className="h-4 w-4 animate-pulse" />
      </div>
      {/* Konten teks judul dan hitung mundur sisa detik cooldown */}
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-white">Batas Frekuensi Permintaan Tercapai (Rate Limit)</p>
        <p className="mt-0.5 text-[11px] leading-relaxed text-amber-200/90">
          Sistem sedang dalam masa jeda pengamanan (*cooldown*). Anda dapat mengirim ulang{' '}
          {actionName} dalam{' '}
          <span className="font-mono text-xs font-bold text-amber-400">
            {cooldownSeconds} detik
          </span>
          .
        </p>
      </div>
    </div>
  );
}
