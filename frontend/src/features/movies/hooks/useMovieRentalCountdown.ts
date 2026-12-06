/**
 * Hook Hitung Mundur Masa Sewa Film VoD (useMovieRentalCountdown)
 * Menghitung sisa waktu akses tonton berdasarkan server_time sebagai Single Source of Truth (SSOT).
 */

// Hook React untuk state lokal, efek interval timer, dan referensi callback stabil
import { useState, useEffect, useRef } from 'react';

// Opsi konfigurasi untuk hook hitung mundur masa sewa film
export interface UseMovieRentalCountdownOptions {
  rentalExpiresAt?: string | null;
  serverTime?: string | null;
  isFreeAccess?: boolean;
  onExpire?: () => void;
}

// Bentuk state hasil perhitungan hitung mundur yang dikembalikan ke komponen UI
export interface MovieRentalCountdownState {
  remainingSeconds: number;
  hours: number;
  minutes: number;
  seconds: number;
  formattedTime: string;
  formattedShort: string;
  isExpired: boolean;
  isWarning: boolean;
  isCritical: boolean;
}

// Fungsi helper untuk menghitung selisih detik awal antara waktu kedaluwarsa dan server_time
function calculateInitialRemaining(
  rentalExpiresAt?: string | null,
  serverTime?: string | null
): number {
  if (!rentalExpiresAt) return -1;
  const target = new Date(rentalExpiresAt).getTime();
  if (isNaN(target)) return -1;
  // SSOT: server_time backend jika ada, fallback ke waktu client jika server_time belum tersedia
  const current = serverTime ? new Date(serverTime).getTime() : Date.now();
  if (isNaN(current)) return -1;
  return Math.floor((target - current) / 1000);
}

/**
 * Headless Hook: Sisa Waktu Sewa Film Digital (SSOT server_time)
 */
// Ekspor custom hook hitung mundur masa sewa film digital
export function useMovieRentalCountdown({
  rentalExpiresAt,
  serverTime,
  isFreeAccess = false,
  onExpire,
}: UseMovieRentalCountdownOptions): MovieRentalCountdownState {
  // Referensi callback onExpire agar tidak memicu reset interval saat referensi fungsi berubah
  const onExpireRef = useRef(onExpire);
  // Efek sinkronisasi nilai callback onExpire terbaru ke dalam ref
  useEffect(() => {
    onExpireRef.current = onExpire;
  });

  // Penanda apakah akses film bersifat bebas batas waktu (film gratis atau tanpa tanggal kedaluwarsa)
  const isNonExpiring = Boolean(isFreeAccess || !rentalExpiresAt);

  // State sisa detik sewa yang dihitung secara awal menggunakan serverTime
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    isNonExpiring ? -1 : calculateInitialRemaining(rentalExpiresAt, serverTime)
  );

  // State pelacak nilai props sebelumnya untuk sinkronisasi ulang saat props berubah
  const [prevExpiresAt, setPrevExpiresAt] = useState(rentalExpiresAt);
  const [prevServerTime, setPrevServerTime] = useState(serverTime);
  const [prevIsFreeAccess, setPrevIsFreeAccess] = useState(isFreeAccess);

  // Sinkronisasi state selama fase render ketika props kedaluwarsa, waktu server, atau akses gratis berubah
  if (
    prevExpiresAt !== rentalExpiresAt ||
    prevServerTime !== serverTime ||
    prevIsFreeAccess !== isFreeAccess
  ) {
    setPrevExpiresAt(rentalExpiresAt);
    setPrevServerTime(serverTime);
    setPrevIsFreeAccess(isFreeAccess);
    setRemainingSeconds(
      isFreeAccess || !rentalExpiresAt ? -1 : calculateInitialRemaining(rentalExpiresAt, serverTime)
    );
  }

  // Hanya expired jika bukan film gratis/tanpa batas dan sisa detik sudah habis
  const isExpired = !isNonExpiring && remainingSeconds <= 0;

  // Efek interval setiap 1 detik untuk mengurangi sisa waktu sewa dan memicu onExpire saat habis
  useEffect(() => {
    if (isNonExpiring || isExpired) {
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
  }, [rentalExpiresAt, serverTime, isNonExpiring, isExpired]);

  // Kembalikan state akses penuh statis jika film tidak memiliki batas waktu sewa
  if (isNonExpiring) {
    return {
      remainingSeconds: -1,
      hours: 0,
      minutes: 0,
      seconds: 0,
      formattedTime: 'Akses Penuh',
      formattedShort: 'Akses Penuh',
      isExpired: false,
      isWarning: false,
      isCritical: false,
    };
  }

  // Pecah sisa detik menjadi komponen jam, menit, dan detik yang aman (minimal 0)
  const safeSeconds = Math.max(0, remainingSeconds);
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  // Helper pemformat angka dua digit (misal 5 -> "05") dan string waktu HH:MM:SS
  const pad = (n: number) => String(n).padStart(2, '0');
  const formattedTime = isExpired ? '00:00:00' : `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;

  // Format ringkas humanis untuk badge atau kartu informasi sisa waktu
  const formattedShort = isExpired
    ? 'Masa Sewa Habis'
    : hours > 0
      ? `${hours} Jam ${minutes} Menit`
      : minutes > 0
        ? `${minutes} Menit ${seconds} Detik`
        : `${seconds} Detik`;

  // Kembalikan objek state hitung mundur lengkap beserta indikator peringatan dan kritis
  return {
    remainingSeconds,
    hours,
    minutes,
    seconds,
    formattedTime,
    formattedShort,
    isExpired,
    isWarning: !isExpired && safeSeconds <= 2 * 3600 && safeSeconds > 30 * 60, // < 2 jam
    isCritical: !isExpired && safeSeconds <= 30 * 60, // < 30 menit
  };
}
