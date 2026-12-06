/**
 * Custom hook penghitung mundur (countdown timer) batas waktu penguncian kursi dan pembayaran
 * berbasis selisih `server_time` terhadap `expires_at` (SSOT).
 */

// Impor React hooks untuk manajemen state, efek interval, dan referensi callback
import { useState, useEffect, useRef } from 'react';

// Antarmuka opsi konfigurasi untuk hook useCountdownTimer
export interface UseCountdownTimerOptions {
  expiresAt: string | null;
  serverTime?: string | null;
  totalDurationSeconds?: number; // default 15 minutes = 900s
  onExpire?: () => void;
}

// Antarmuka nilai kembalian status timer beserta flag peringatan dan persentase progres
export interface CountdownTimerState {
  minutes: number;
  seconds: number;
  formatted: string;
  remainingSeconds: number;
  progressPercentage: number;
  isWarning: boolean;
  isCritical: boolean;
  isExpired: boolean;
}

/**
 * Fungsi helper untuk menghitung sisa detik dari waktu kedaluwarsa terhadap waktu server.
 */
function computeRemainingSeconds(
  expiresAt: string | null,
  serverTime: string | null | undefined,
  totalDurationSeconds: number
): number {
  if (!expiresAt) return totalDurationSeconds;

  const target = new Date(expiresAt).getTime();
  const current = serverTime ? new Date(serverTime).getTime() : Date.now();

  if (isNaN(target) || isNaN(current)) {
    return totalDurationSeconds;
  }

  const diffSeconds = Math.floor((target - current) / 1000);
  return Math.max(0, diffSeconds);
}

/**
 * Hook headless penghitung mundur detik demi detik yang mengeksekusi `onExpire` saat waktu habis.
 */
export function useCountdownTimer({
  expiresAt,
  serverTime,
  totalDurationSeconds = 900,
  onExpire,
}: UseCountdownTimerOptions): CountdownTimerState {
  // Referensi callback onExpire agar interval tidak perlu di-reset saat referensi fungsi berubah
  const onExpireRef = useRef(onExpire);
  // Sinkronkan referensi onExpire terbaru pada setiap render
  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  // State sisa waktu dalam satuan detik
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    computeRemainingSeconds(expiresAt, serverTime, totalDurationSeconds)
  );

  // State pelacak nilai prop sebelumnya untuk sinkronisasi instan saat expiresAt/serverTime berubah
  const [prevExpiresAt, setPrevExpiresAt] = useState(expiresAt);
  const [prevServerTime, setPrevServerTime] = useState(serverTime);

  // Hitung ulang sisa detik jika expiresAt atau serverTime diperbarui
  if (prevExpiresAt !== expiresAt || prevServerTime !== serverTime) {
    setPrevExpiresAt(expiresAt);
    setPrevServerTime(serverTime);
    setRemainingSeconds(computeRemainingSeconds(expiresAt, serverTime, totalDurationSeconds));
  }

  // Penanda apakah hitung mundur telah mencapai nol
  const isFinished = remainingSeconds <= 0;

  // Efek interval 1 detik untuk mengurangi sisa waktu dan memicu onExpire saat habis
  useEffect(() => {
    if (isFinished) {
      onExpireRef.current?.();
      return;
    }

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          onExpireRef.current?.();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [expiresAt, serverTime, isFinished]);

  // Ekstraksi menit, detik, format MM:SS, persentase bar, dan flag fase peringatan
  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formatted = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const progressPercentage = Math.min(
    100,
    Math.max(0, (remainingSeconds / totalDurationSeconds) * 100)
  );

  const isWarning = remainingSeconds <= 300 && remainingSeconds > 120; // < 5 menit
  const isCritical = remainingSeconds <= 120 && remainingSeconds > 0; // < 2 menit
  const isExpired = remainingSeconds <= 0;

  return {
    minutes,
    seconds,
    formatted,
    remainingSeconds,
    progressPercentage,
    isWarning,
    isCritical,
    isExpired,
  };
}
