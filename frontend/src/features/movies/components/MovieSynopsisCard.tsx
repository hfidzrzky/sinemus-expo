/**
 * Komponen MovieSynopsisCard
 * Menampilkan kartu sinopsis cerita, nama sutradara, informasi jaminan akses digital, dan daftar pemeran utama.
 */

// Pustaka React untuk mendefinisikan komponen fungsional
import React from 'react';
// Ikon informasi sutradara, jaminan layanan, dan daftar pemeran dari Lucide React
import { UserCheck, ShieldCheck, Sparkles } from 'lucide-react';
// Hook query pengaturan publik platform untuk mengambil durasi sewa default
import { usePublicSettingsQuery } from '@/features/admin';
// Utilitas penggabungan kelas CSS/Tailwind secara kondisional
import { cn } from '@/lib/utils';
// Tipe data detail film dan item pemeran
import type { MovieDetail, CastItem } from '../types';

// Properti komponen MovieSynopsisCard
export interface MovieSynopsisCardProps {
  movie: MovieDetail;
  className?: string;
}

// Ekspor komponen kartu sinopsis dan kredensial pemeran film
export const MovieSynopsisCard: React.FC<MovieSynopsisCardProps> = ({ movie, className = '' }) => {
  // Ambil pengaturan publik platform untuk durasi sewa film VoD
  const { data: publicSettings } = usePublicSettingsQuery();

  // Tentukan durasi akses sewa dalam jam (prioritas per film, fallback pengaturan publik, default 48 jam)
  const rentalDurationHours =
    movie.rental_duration_hours ||
    publicSettings?.business_policies?.vod_rental_duration_hours ||
    48;

  // Helper renderer untuk menormalisasi daftar pemain (baik string maupun objek CastMember)
  const renderCastItem = (castItem: CastItem, index: number) => {
    if (typeof castItem === 'string') {
      return (
        <span
          key={`cast-${index}`}
          className="rounded-lg border border-neutral-800 bg-neutral-900/70 px-3 py-1.5 text-xs font-medium text-neutral-300"
        >
          {castItem}
        </span>
      );
    }

    return (
      <span
        key={`cast-${index}`}
        className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900/70 px-3 py-1.5 text-xs text-neutral-300"
      >
        <span className="font-semibold text-neutral-200">{castItem.actor}</span>
        {castItem.role && <span className="text-neutral-500">({castItem.role})</span>}
      </span>
    );
  };

  return (
    <div
      className={cn(
        'space-y-6 rounded-2xl border border-neutral-800/80 bg-neutral-950/80 p-6 backdrop-blur sm:p-8',
        className
      )}
    >
      {/* Seksi Sinopsis Cerita */}
      <div className="space-y-3">
        <h3 className="font-display text-lg font-bold text-white sm:text-xl">Sinopsis</h3>
        <p className="whitespace-pre-line text-sm leading-relaxed text-neutral-300 sm:text-base">
          {movie.synopsis || 'Sinopsis belum tersedia untuk film ini.'}
        </p>
      </div>

      {/* Seksi Kredensial Sutradara, Jaminan Layanan, dan Pemeran Utama */}
      <div className="border-t border-neutral-800/70 pt-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {/* Blok Informasi Sutradara */}
          <div className="space-y-2">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-400">
              <UserCheck className="h-4 w-4 text-blue-400" />
              Sutradara
            </h4>
            <p className="text-sm font-medium text-white sm:text-base">
              {movie.director || 'Tidak ditentukan'}
            </p>
          </div>

          {/* Blok Jaminan Layanan Digital Resmi */}
          <div className="flex items-start gap-3 rounded-xl border border-blue-500/20 bg-blue-950/20 p-4 text-xs text-blue-200">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
            <div className="space-y-1">
              <span className="font-semibold text-white">Jaminan Akses Digital Resmi</span>
              <p className="text-neutral-300">
                Akses streaming aktif selama <strong>{rentalDurationHours} jam</strong> sejak
                pembayaran diverifikasi. Akses bebas putar berulang kali tanpa jeda iklan dengan
                kualitas HD Cloudflare Stream.
              </p>
            </div>
          </div>
        </div>

        {/* Blok Daftar Pemeran / Cast */}
        {Array.isArray(movie.cast) && movie.cast.length > 0 && (
          <div className="mt-6 space-y-3">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-neutral-400">
              <Sparkles className="h-4 w-4 text-amber-400" />
              Pemeran Utama
            </h4>
            <div className="flex flex-wrap gap-2">{movie.cast.map(renderCastItem)}</div>
          </div>
        )}
      </div>
    </div>
  );
};
