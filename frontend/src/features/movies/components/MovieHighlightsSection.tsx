/**
 * Komponen MovieHighlightsSection (dan alias MovieLooksFilmSection)
 * Menampilkan galeri horizontal foto-foto adegan (Looks Film) yang dapat diklik untuk pratinjau penuh.
 */

// Pustaka React dan useRef untuk referensi elemen kartu pada animasi hover
import React, { useRef } from 'react';
// Ikon gambar dari Lucide React
import { Image as ImageIcon } from 'lucide-react';
// Utilitas penggabungan kelas CSS/Tailwind secara kondisional
import { cn } from '@/lib/utils';
// Custom hook animasi hover untuk kartu galeri
import { useCardHover } from '@/hooks';
// Tipe data detail lengkap film VoD
import type { MovieDetail } from '../types';

// Properti komponen MovieHighlightsSection
export interface MovieHighlightsSectionProps {
  movie: MovieDetail;
  onOpenTrailerModal?: () => void;
  onSelectImage?: (imageUrl: string) => void;
  className?: string;
}

// Properti internal kartu foto adegan LookFilmCard
interface LookFilmCardProps {
  photoUrl: string;
  index: number;
  onSelectImage?: (imageUrl: string) => void;
}

// Sub-komponen kartu foto adegan individual dengan efek hover dan badge nomor urut
const LookFilmCard: React.FC<LookFilmCardProps> = ({ photoUrl, index, onSelectImage }) => {
  // Referensi elemen kartu untuk animasi hover
  const cardRef = useRef<HTMLDivElement>(null);
  // Terapkan animasi elevasi halus saat kartu di-hover
  useCardHover(cardRef, { yOffset: -4, scale: 1.02 });

  return (
    <div ref={cardRef} data-reveal-item className="group relative w-52 shrink-0 sm:w-60 md:w-64">
      {/* Tombol Thumbnail Gambar 16:9 */}
      <button
        type="button"
        onClick={() => onSelectImage?.(photoUrl)}
        className="relative aspect-[16/9] w-full cursor-pointer overflow-hidden rounded-xl border border-neutral-800 bg-neutral-900 transition-colors hover:border-blue-500/50 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <img
          src={photoUrl}
          alt={`Look Film #${index + 1}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
        <span className="absolute bottom-2 left-2 rounded bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-white backdrop-blur-md">
          Look #{index + 1}
        </span>
        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
          <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white shadow-lg backdrop-blur-md">
            <ImageIcon className="h-4 w-4" />
          </div>
        </div>
      </button>

      {/* Keterangan Foto Adegan */}
      <div className="mt-2 space-y-0.5">
        <p className="text-xs font-semibold text-neutral-200 group-hover:text-white sm:text-sm">
          Foto Adegan #{index + 1}
        </p>
        <p className="text-[11px] text-neutral-500">Klik untuk melihat foto penuh</p>
      </div>
    </div>
  );
};

// Ekspor komponen seksi galeri foto adegan film
export const MovieHighlightsSection: React.FC<MovieHighlightsSectionProps> = ({
  movie,
  onSelectImage,
  className = '',
}) => {
  // Ambil daftar URL foto adegan atau fallback array kosong
  const lookFilms = movie.look_films || [];

  // Jika tidak ada still foto look film, jangan render seksi kosong
  if (lookFilms.length === 0) {
    return null;
  }

  return (
    <section className={cn('space-y-4', className)} aria-labelledby="looks-film-heading">
      {/* Header Seksi Galeri Looks Film */}
      <div data-reveal="heading" className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ImageIcon className="h-5 w-5 text-blue-400" />
          <h2
            id="looks-film-heading"
            className="font-display text-lg font-bold tracking-tight text-white sm:text-xl"
          >
            Looks Film
          </h2>
        </div>
        <span className="text-xs text-neutral-400">{lookFilms.length} Foto Adegan</span>
      </div>

      {/* Daftar Scroll Horizontal Kartu Foto Adegan */}
      <div data-reveal-stagger className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
        {/* Kartu Galeri Still Foto Adegan (Looks Film) — Hanya Gambar */}
        {lookFilms.map((photoUrl, idx) => (
          <LookFilmCard
            key={`${photoUrl}-${idx}`}
            photoUrl={photoUrl}
            index={idx}
            onSelectImage={onSelectImage}
          />
        ))}
      </div>
    </section>
  );
};

// Ekspor alias komponen MovieLooksFilmSection untuk kompatibilitas penamaan lama
export const MovieLooksFilmSection = MovieHighlightsSection;
