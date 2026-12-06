/**
 * Komponen EmptyMoviesState
 * Menampilkan tampilan status kosong saat katalog film VoD belum tersedia atau hasil filter tidak ditemukan.
 */

// Pustaka React untuk mendefinisikan komponen fungsional
import React from 'react';
// Ikon dekoratif dan penunjuk aksi dari Lucide React
import { Film, Ticket, ArrowRight } from 'lucide-react';
// Utilitas penggabungan kelas CSS/Tailwind secara kondisional
import { cn } from '@/lib/utils';

// Properti konfigurasi untuk komponen EmptyMoviesState
export interface EmptyMoviesStateProps {
  title?: string;
  description?: string;
  showSectionHeader?: boolean;
  onExploreEvents?: () => void;
  className?: string;
}

// Ekspor komponen UI state kosong untuk bagian katalog film streaming
export const EmptyMoviesState: React.FC<EmptyMoviesStateProps> = ({
  title = 'Katalog Film Segera Hadir',
  description = 'Kurasi karya film independen dan rilisan orisinal festival sedang dipersiapkan untuk penayangan digital legal beresolusi tinggi.',
  showSectionHeader = true,
  onExploreEvents,
  className,
}) => {
  return (
    <div className={cn('space-y-3 sm:space-y-4', className)}>
      {/* Header Seksi Katalog Film (Opsional) */}
      {showSectionHeader && (
        <div className="flex items-end justify-between px-1">
          <div className="space-y-0.5">
            <h3 className="font-display text-base font-bold tracking-tight text-white sm:text-2xl">
              Streaming Film
            </h3>
            <p className="text-[11px] font-normal text-neutral-400 sm:text-sm">
              Video-on-Demand kurasi karya festival &amp; sineas lokal
            </p>
          </div>
        </div>
      )}

      {/* Kartu Utama Informasi Katalog Kosong & Tombol Navigasi ke Jadwal Bioskop */}
      <div className="rounded-2xl border border-neutral-800 bg-vercel-card p-6 text-center sm:p-10">
        <div className="flex flex-col items-center">
          {/* Ikon Film */}
          <Film className="h-8 w-8 text-neutral-400 sm:h-9 sm:w-9" aria-hidden="true" />

          {/* Judul Status Kosong */}
          <h4 className="mt-3 font-display text-sm font-bold tracking-tight text-white sm:text-base md:text-lg">
            {title}
          </h4>
          {/* Deskripsi Tambahan */}
          {description && (
            <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-neutral-400 sm:text-sm sm:leading-relaxed">
              {description}
            </p>
          )}

          {/* Tombol Aksi Eksplorasi Jadwal Screening Bioskop */}
          {onExploreEvents && (
            <button
              type="button"
              onClick={onExploreEvents}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-vercel-elevated px-4 py-2 text-xs font-semibold text-neutral-200 transition-colors duration-200 hover:border-neutral-700 hover:bg-vercel-overlay hover:text-white active:scale-[0.98] sm:text-sm"
            >
              <Ticket className="h-4 w-4 text-sinemus-blue-light" aria-hidden="true" />
              <span>Lihat Jadwal Screening Bioskop</span>
              <ArrowRight className="h-3.5 w-3.5 text-neutral-400" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
