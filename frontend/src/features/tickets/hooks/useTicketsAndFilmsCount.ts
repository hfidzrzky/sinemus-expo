/**
 * Hook Penghitung Tiket & Film Aktif (useTicketsAndFilmsCount)
 * Menghitung jumlah tiket screening aktif dan film VoD yang masih dalam masa sewa untuk badge navigasi.
 */

// Hook React untuk memoization hasil kalkulasi jumlah item aktif
import { useMemo } from 'react';
// Hook query daftar tiket pengguna dengan filter status
import { useMyTicketsQuery } from '../api/useMyTicketsQuery';
// Hook query daftar film sewa pengguna
import { useMyFilmsQuery } from '../api/useMyFilmsQuery';

// Struktur nilai kembalian ringkasan jumlah tiket dan film aktif pengguna
export interface TicketsAndFilmsCount {
  activeTicketsCount: number;
  activeFilmsCount: number;
  totalActiveCount: number;
  hasActiveItems: boolean;
  isLoading: boolean;
}

/**
 * Headless Hook untuk menghitung akumulasi tiket screening aktif dan film sewa aktif murni.
 * Mematuhi Server Time sebagai SSOT: item yang sudah menjadi riwayat (lewat jadwal tayang,
 * sudah check-in, atau sewa kedaluwarsa) otomatis dieksklusi dari counter.
 *
 * @param enabled Menentukan apakah kueri TanStack Query aktif (biasanya isAuthenticated && currentUser)
 */
// Ekspor custom hook penghitung total tiket screening aktif dan film VoD aktif
export function useTicketsAndFilmsCount(enabled = true): TicketsAndFilmsCount {
  // Ambil daftar tiket berstatus 'upcoming' jika kueri diaktifkan
  const { data: upcomingTickets = [], isLoading: isLoadingTickets } = useMyTicketsQuery(
    'upcoming',
    enabled
  );
  // Ambil daftar film VoD yang disewa pengguna jika kueri diaktifkan
  const { data: films = [], isLoading: isLoadingFilms } = useMyFilmsQuery(enabled);

  // Memoize perhitungan jumlah item aktif murni agar tidak dihitung ulang saat render yang tidak relevan
  const { activeTicketsCount, activeFilmsCount, totalActiveCount, hasActiveItems } = useMemo(() => {
    if (!enabled) {
      return {
        activeTicketsCount: 0,
        activeFilmsCount: 0,
        totalActiveCount: 0,
        hasActiveItems: false,
      };
    }

    // 1. Filter tiket bioskop aktif murni (sudah dibayar, belum check-in, dan jadwal masih akan datang)
    const validActiveTickets = upcomingTickets.filter((ticket) => {
      return (
        ticket.payment_status === 'paid' &&
        ticket.checkin_status !== 'checked_in' &&
        Boolean(ticket.is_upcoming)
      );
    });

    // 2. Filter sewa film VoD aktif murni (belum kedaluwarsa dan sisa detik lebih dari 0)
    const validActiveFilms = films.filter((film) => {
      return !film.is_expired && film.remaining_seconds > 0;
    });

    const ticketsCount = validActiveTickets.length;
    const filmsCount = validActiveFilms.length;
    const totalCount = ticketsCount + filmsCount;

    return {
      activeTicketsCount: ticketsCount,
      activeFilmsCount: filmsCount,
      totalActiveCount: totalCount,
      hasActiveItems: totalCount > 0,
    };
  }, [enabled, upcomingTickets, films]);

  // Kembalikan ringkasan jumlah item aktif dan status loading gabungan
  return {
    activeTicketsCount,
    activeFilmsCount,
    totalActiveCount,
    hasActiveItems,
    isLoading: enabled && (isLoadingTickets || isLoadingFilms),
  };
}
