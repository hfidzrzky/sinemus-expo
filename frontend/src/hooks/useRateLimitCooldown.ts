/**
 * Custom Hook Cooldown Rate Limit (`useRateLimitCooldown.ts`)
 * Mengelola hitung mundur masa tunggu saat API mengembalikan status HTTP 429 (Too Many Requests),
 * membaca durasi `retryAfter` dari `ApiError`, dan menonaktifkan aksi sementara hingga cooldown habis.
 */

// Hook inti React untuk state hitung mundur, interval timer, callback, dan ref callback
import { useState, useEffect, useCallback, useRef } from 'react';
// Kelas error standar API untuk memeriksa status 429 dan header `retryAfter`
import { ApiError } from '@/lib/api-client';

/**
 * Opsi konfigurasi untuk hook `useRateLimitCooldown`.
 */
export interface UseRateLimitCooldownOptions {
  /**
   * Durasi fallback (detik) jika respons 429 tidak menyertakan Retry-After.
   * Default: 60 detik.
   */
  defaultSeconds?: number;
  /**
   * Callback yang dipanggil saat cooldown selesai (mencapai 0).
   */
  onFinish?: () => void;
}

/**
 * Struktur state dan fungsi kontrol yang dikembalikan oleh `useRateLimitCooldown`.
 */
export interface UseRateLimitCooldownReturn {
  /**
   * Sisa detik waktu tunggu cooldown.
   */
  cooldownSeconds: number;
  /**
   * Status apakah sistem saat ini sedang dalam masa cooldown rate limit.
   */
  isCooldownActive: boolean;
  /**
   * Pemicu cooldown: dapat menerima objek error (ApiError), number detik, atau error sembarang.
   */
  triggerCooldown: (secondsOrError: number | unknown) => void;
  /**
   * Reset cooldown secara instan ke 0.
   */
  resetCooldown: () => void;
}

/**
 * Headless Hook Reusable untuk Manajemen State Rate Limit Cooldown (SRP & SSOT).
 * Menghitung mundur detik cooldown secara reaktif per 1 detik dan otomatis nonaktif saat 0.
 */
export function useRateLimitCooldown(
  options?: UseRateLimitCooldownOptions
): UseRateLimitCooldownReturn {
  // State jumlah detik tersisa sebelum aksi dapat dicoba kembali
  const [cooldownSeconds, setCooldownSeconds] = useState<number>(0);
  // Referensi stabil ke callback `onFinish` agar interval tidak perlu di-reset saat callback berubah
  const onFinishRef = useRef(options?.onFinish);

  // Sinkronkan ref callback `onFinish` terbaru
  useEffect(() => {
    onFinishRef.current = options?.onFinish;
  }, [options?.onFinish]);

  // Flag penanda apakah timer hitung mundur sedang berjalan
  const isCooldownActive = cooldownSeconds > 0;

  // Jalankan interval 1 detik untuk mengurangi `cooldownSeconds` hingga mencapai 0
  useEffect(() => {
    if (!isCooldownActive) return;

    const timer = setInterval(() => {
      setCooldownSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onFinishRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isCooldownActive]);

  /**
   * Memulai masa cooldown berdasarkan angka detik langsung atau properti `retryAfter` pada `ApiError`.
   */
  const triggerCooldown = useCallback(
    (secondsOrError: number | unknown) => {
      if (typeof secondsOrError === 'number') {
        setCooldownSeconds(Math.max(1, secondsOrError));
        return;
      }

      if (secondsOrError instanceof ApiError && secondsOrError.status === 429) {
        const waitSeconds = secondsOrError.retryAfter ?? options?.defaultSeconds ?? 60;
        setCooldownSeconds(Math.max(1, waitSeconds));
        return;
      }

      // Fallback aman untuk error 429 umum
      const waitSeconds = options?.defaultSeconds ?? 60;
      setCooldownSeconds(Math.max(1, waitSeconds));
    },
    [options?.defaultSeconds]
  );

  /** Menghentikan dan mereset sisa waktu cooldown menjadi 0 secara manual */
  const resetCooldown = useCallback(() => {
    setCooldownSeconds(0);
  }, []);

  return {
    cooldownSeconds,
    isCooldownActive: cooldownSeconds > 0,
    triggerCooldown,
    resetCooldown,
  };
}
