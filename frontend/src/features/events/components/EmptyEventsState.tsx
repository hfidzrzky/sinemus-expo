/**
 * Komponen tampilan keadaan kosong (empty state) saat tidak ada jadwal acara screening yang aktif atau sesuai filter.
 */

// Impor React untuk definisi komponen fungsional
import React from 'react';
// Impor ikon kalender, film, dan panah dari lucide-react untuk ilustrasi UI
import { CalendarDays, Film, ArrowRight } from 'lucide-react';
// Impor utilitas penggabung class Tailwind (cn)
import { cn } from '@/lib/utils';

// Antarmuka properti untuk komponen EmptyEventsState
export interface EmptyEventsStateProps {
  title?: string;
  description?: string;
  showSectionHeader?: boolean;
  onExploreMovies?: () => void;
  className?: string;
}

/**
 * Komponen presentasional untuk menampilkan informasi belum adanya jadwal screening
 * beserta tombol navigasi opsional menuju katalog streaming film.
 */
export const EmptyEventsState: React.FC<EmptyEventsStateProps> = ({
  title = 'Belum Ada Jadwal Screening Aktif',
  description = 'Saat ini seluruh sesi penayangan telah selesai atau sedang dalam tahap kurasi jadwal berikutnya. Nantikan pengumuman jadwal penayangan selanjutnya.',
  showSectionHeader = true,
  onExploreMovies,
  className,
}) => {
  return (
    <div className={cn('space-y-3 sm:space-y-4', className)}>
      {/* Header bagian seksi Event Screening jika diaktifkan */}
      {showSectionHeader && (
        <div className="flex items-end justify-between px-1">
          <div className="space-y-0.5">
            <h3 className="font-display text-base font-bold tracking-tight text-white sm:text-2xl">
              Event Screening
            </h3>
            <p className="text-[11px] font-normal text-neutral-400 sm:text-sm">
              Penayangan bioskop alternatif &amp; venue kampus
            </p>
          </div>
        </div>
      )}

      {/* Kartu pesan kosong utama beserta ikon dan tombol eksplorasi katalog */}
      <div className="rounded-2xl border border-neutral-800 bg-vercel-card p-6 text-center sm:p-10">
        <div className="flex flex-col items-center">
          {/* Ikon ilustrasi jadwal kosong */}
          <CalendarDays className="h-8 w-8 text-neutral-400 sm:h-9 sm:w-9" aria-hidden="true" />

          {/* Judul pesan kosong */}
          <h4 className="mt-3 font-display text-sm font-bold tracking-tight text-white sm:text-base md:text-lg">
            {title}
          </h4>
          {/* Deskripsi penjelas opsional */}
          {description && (
            <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-neutral-400 sm:text-sm sm:leading-relaxed">
              {description}
            </p>
          )}

          {/* Tombol aksi untuk mengarahkan pengguna ke katalog VoD */}
          {onExploreMovies && (
            <button
              type="button"
              onClick={onExploreMovies}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-vercel-elevated px-4 py-2 text-xs font-semibold text-neutral-200 transition-colors duration-200 hover:border-neutral-700 hover:bg-vercel-overlay hover:text-white active:scale-[0.98] sm:text-sm"
            >
              <Film className="h-4 w-4 text-sinemus-blue-light" aria-hidden="true" />
              <span>Jelajahi Katalog Streaming Film</span>
              <ArrowRight className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
