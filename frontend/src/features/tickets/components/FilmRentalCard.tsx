/**
 * Komponen FilmRentalCard
 * Menampilkan kartu daftar film VoD yang disewa pengguna beserta hitung mundur sisa masa akses dan tombol putar.
 */

// Pustaka React beserta hook useState dan useEffect untuk penghitung waktu berjalan tiap detik
import React, { useState, useEffect } from 'react';
// Ikon pemutar film dari Lucide React
import { Play } from 'lucide-react';
// Utilitas pemformat waktu hitung mundur ke format jam:menit:detik
import { formatCountdownTimer } from '@/lib/utils';
// Hook pengaturan publik platform untuk durasi standar sewa VoD
import { usePublicSettingsQuery } from '@/features/admin';
// Utilitas pemformat durasi film dari domain movies
import { formatMovieDuration } from '@/features/movies';
// Tipe data item film sewa milik pengguna
import type { MyFilmRentalItem } from '../types';

// Properti komponen FilmRentalCard
export interface FilmRentalCardProps {
  film: MyFilmRentalItem;
  onWatch?: (slug: string) => void;
}

// Ekspor komponen kartu film sewa pengguna
export const FilmRentalCard: React.FC<FilmRentalCardProps> = ({ film, onWatch }) => {
  // Ambil pengaturan publik platform untuk mengetahui durasi sewa VoD bawaan
  const { data: publicSettings } = usePublicSettingsQuery();
  // Durasi sewa dalam jam (default 48 jam bila belum dimuat)
  const vodRentalHours = publicSettings?.business_policies.vod_rental_duration_hours ?? 48;
  // State penghitung detik berlalu yang disinkronkan terhadap nilai awal film.remaining_seconds
  const [tick, setTick] = useState<{ sourceSeconds: number; elapsed: number }>({
    sourceSeconds: film.remaining_seconds,
    elapsed: 0,
  });

  // Hitung detik berlalu aktif dan sisa detik akses sewa saat ini
  const activeElapsed = tick.sourceSeconds === film.remaining_seconds ? tick.elapsed : 0;
  const remainingSeconds = Math.max(0, film.remaining_seconds - activeElapsed);

  // Efek interval setiap 1 detik untuk mengurangi sisa waktu sewa selama masih positif
  useEffect(() => {
    if (film.remaining_seconds <= 0) return;

    const interval = window.setInterval(() => {
      setTick((prev) => {
        const baseElapsed = prev.sourceSeconds === film.remaining_seconds ? prev.elapsed : 0;
        const nextElapsed = baseElapsed + 1;
        if (film.remaining_seconds - nextElapsed <= 0) {
          window.clearInterval(interval);
        }
        return {
          sourceSeconds: film.remaining_seconds,
          elapsed: nextElapsed,
        };
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [film.remaining_seconds]);

  // Penanda apakah masa akses sewa film sudah habis
  const isExpired = film.is_expired || remainingSeconds <= 0;

  // Fungsi helper untuk memformat sisa detik ke format jam & menit yang mudah dibaca
  const formatRemainingHuman = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    if (hours > 0) {
      return `${hours} Jam ${minutes} Menit`;
    }
    return formatCountdownTimer(seconds);
  };

  return (
    <div
      data-reveal-item
      className="flex flex-col justify-between gap-4 px-4 py-4 transition-colors hover:bg-neutral-900/50 sm:flex-row sm:items-center sm:px-5 sm:py-5"
    >
      {/* Bagian Kiri: Poster & Informasi Judul, Genre, Durasi, serta Sisa Waktu Akses */}
      <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
        <img
          src={film.poster_url}
          alt={film.title}
          className="h-20 w-14 shrink-0 rounded-lg border border-neutral-800 bg-neutral-950 object-cover sm:h-24 sm:w-16"
        />

        <div className="min-w-0 space-y-1">
          <h3 className="truncate font-display text-base font-semibold text-white">{film.title}</h3>

          <p className="text-xs text-neutral-400">
            {film.genre}
            {formatMovieDuration(film.duration_minutes)
              ? ` • ${formatMovieDuration(film.duration_minutes)}`
              : ''}
          </p>

          <div className="pt-0.5 text-xs">
            {isExpired ? (
              <span className="text-neutral-500">
                Masa akses streaming {vodRentalHours} jam telah berakhir
              </span>
            ) : (
              <span className="text-neutral-300">
                Sisa waktu akses:{' '}
                <span className="font-mono font-medium tabular-nums text-emerald-400">
                  {formatRemainingHuman(remainingSeconds)}
                </span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Bagian Kanan: Indikator Status Streaming & Tombol Aksi Nonton */}
      <div className="flex shrink-0 items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-2.5">
        {/* Badge Status Aktif atau Selesai */}
        <div className="inline-flex items-center gap-1.5 text-xs font-medium">
          <span
            aria-hidden="true"
            className={`h-1.5 w-1.5 shrink-0 rounded-full ${isExpired ? 'bg-neutral-500' : 'bg-emerald-400'}`}
          />
          <span className={isExpired ? 'text-neutral-400' : 'text-neutral-200'}>
            {isExpired ? 'Akses Selesai' : 'Streaming Aktif'}
          </span>
        </div>

        {/* Tombol Nonton Film atau Status Nonaktif Saat Kedaluwarsa */}
        <div>
          {isExpired ? (
            <button
              type="button"
              disabled
              className="inline-flex min-h-[36px] cursor-not-allowed items-center rounded-lg bg-neutral-900 px-3.5 py-1.5 text-xs font-medium text-neutral-500"
            >
              Akses Berakhir
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onWatch?.(film.slug)}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-sinemus-blue px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sinemus-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98]"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              <span>Nonton Film</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
