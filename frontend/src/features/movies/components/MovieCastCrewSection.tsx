/**
 * Komponen MovieCastCrewSection
 * Menampilkan daftar sutradara dan pemeran film dalam format teks terstruktur pada halaman detail film.
 */

// Pustaka React untuk mendefinisikan komponen fungsional
import React from 'react';
// Utilitas penggabungan kelas CSS/Tailwind secara kondisional
import { cn } from '@/lib/utils';
// Tipe data detail film dan item pemeran
import type { MovieDetail, CastItem } from '../types';

// Properti komponen MovieCastCrewSection
export interface MovieCastCrewSectionProps {
  movie: MovieDetail;
  className?: string;
}

// Ekspor komponen seksi informasi sutradara dan jajaran pemeran film
export const MovieCastCrewSection: React.FC<MovieCastCrewSectionProps> = ({
  movie,
  className = '',
}) => {
  // Normalisasi daftar nama aktor/pemeran menjadi format string bersih ("Aktor memerankan Peran")
  const castList = Array.isArray(movie.cast)
    ? movie.cast
        .map((item: CastItem) => {
          if (typeof item === 'string') {
            return item.trim().replace(/\s+sebagai\s+/gi, ' memerankan ');
          }
          if (item && typeof item === 'object') {
            const actor = item.actor?.trim() || '';
            const role = item.role?.trim();
            if (!actor) return '';
            return role ? `${actor} memerankan ${role}` : actor;
          }
          return '';
        })
        .filter(Boolean)
    : [];

  // Nama sutradara dengan fallback '-' jika kosong
  const directorName = movie.director?.trim() || '-';

  return (
    <section
      data-reveal="block"
      className={cn('space-y-3', className)}
      aria-labelledby="movie-credits-heading"
    >
      {/* Judul Seksi Pemeran & Sutradara */}
      <h2
        id="movie-credits-heading"
        className="font-display text-lg font-bold tracking-tight text-white sm:text-xl"
      >
        Detail Pemeran & Sutradara
      </h2>

      {/* Tampilan Teks Rapi Bersih (Tanpa Border Box & Tanpa Icon Sesuai UX Clean) */}
      <div className="space-y-3 pt-1 text-sm">
        {/* Baris Informasi Sutradara */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
          <span className="min-w-[100px] shrink-0 font-semibold text-neutral-400">Sutradara :</span>
          <span className="text-sm font-medium text-white sm:text-base">{directorName}</span>
        </div>

        {/* Baris Daftar Aktor / Pemeran (Disusun ke bawah per baris, tanpa pemisah koma) */}
        <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-3">
          <span className="min-w-[100px] shrink-0 font-semibold text-neutral-400">Aktor :</span>
          {castList.length > 0 ? (
            <div className="flex flex-col gap-1.5 text-sm font-medium leading-relaxed text-neutral-200 sm:text-base">
              {castList.map((castItem, idx) => (
                <span key={`${castItem}-${idx}`}>{castItem}</span>
              ))}
            </div>
          ) : (
            <span className="text-sm font-medium text-neutral-400 sm:text-base">-</span>
          )}
        </div>
      </div>
    </section>
  );
};
