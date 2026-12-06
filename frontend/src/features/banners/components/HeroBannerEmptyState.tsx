/**
 * Komponen tampilan kosong (fallback) untuk Hero Banner.
 * Ditampilkan pada beranda ketika tidak ada banner aktif dari server, berisi informasi platform dan tombol CTA utama.
 */

// Mengimpor React untuk deklarasi komponen fungsional
import React from 'react';
// Mengimpor ikon-ikon UI dari lucide-react untuk badge editorial dan tombol CTA
import { Ticket, Film, Clapperboard, ArrowRight } from 'lucide-react';
// Mengimpor utilitas penggabung class Tailwind secara kondisional
import { cn } from '@/lib/utils';

// Mendefinisikan dan mengekspor tipe props untuk komponen HeroBannerEmptyState
export interface HeroBannerEmptyStateProps {
  onNavigate?: (path: string) => void;
  className?: string;
}

// Mengekspor komponen tampilan hero fallback saat daftar banner kosong
export const HeroBannerEmptyState: React.FC<HeroBannerEmptyStateProps> = ({
  onNavigate,
  className,
}) => {
  return (
    <div
      className={cn(
        'relative min-h-[420px] w-full select-none overflow-hidden border-b border-neutral-900 bg-vercel-canvas sm:min-h-[480px] md:min-h-[540px] lg:min-h-[600px]',
        className
      )}
      role="banner"
      aria-label="Sinemus Cinematic Showcase"
    >
      {/* Lapisan gradasi gelap di bagian bawah agar transisi ke konten halaman mulus */}
      {/* Subtle Scrim Transition to Root Canvas */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black via-black/80 to-transparent sm:h-44"
        aria-hidden="true"
      />

      {/* Kontainer konten hero utama dengan padding aman di bawah navbar */}
      {/* Main Hero Content (Safe Padding for Navbar Top Clearance) */}
      <div className="relative z-20 flex h-full min-h-[420px] flex-col justify-end px-4 pb-8 pt-24 sm:min-h-[480px] sm:px-6 sm:pb-12 sm:pt-28 md:min-h-[540px] md:pb-16 md:pl-16 md:pr-6 lg:min-h-[600px] lg:pb-20 lg:pl-20 lg:pr-8">
        <div className="max-w-2xl space-y-4 sm:space-y-5">
          {/* Bagian label identitas edisi platform */}
          {/* Editorial Eyebrow */}
          <div className="flex items-center gap-2">
            <Clapperboard className="h-4 w-4 text-sinemus-blue-light" aria-hidden="true" />
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-neutral-300 sm:text-xs">
              Sinemus Screen • Campus Software Expo Edition
            </span>
          </div>

          {/* Blok judul utama dan deskripsi ringkas platform */}
          {/* Headline Typography */}
          <div className="space-y-2.5">
            <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl lg:leading-[1.12]">
              Ruang Temu Karya Sinema &amp; Penonton Layar Lebar
            </h1>
            <p className="max-w-xl text-xs font-normal leading-relaxed text-neutral-300 sm:text-sm sm:leading-relaxed md:text-base">
              Kurasi penayangan bioskop alternatif, reservasi kursi studio eksklusif kampus, dan
              koleksi streaming VoD legal karya sineas independen Indonesia.
            </p>
          </div>

          {/* Kelompok tombol aksi navigasi ke jadwal screening dan katalog VoD */}
          {/* CTA Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1 sm:pt-2">
            {/* Tombol CTA primer menuju halaman daftar event screening */}
            <button
              type="button"
              onClick={() => onNavigate?.('/events')}
              className="group inline-flex items-center gap-2 rounded-xl bg-sinemus-blue px-4 py-2.5 text-xs font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-sinemus-blue-hover active:scale-[0.98] sm:px-5 sm:py-3 sm:text-sm"
            >
              <Ticket className="h-4 w-4" aria-hidden="true" />
              <span>Jelajahi Jadwal Screening</span>
              <ArrowRight
                className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            {/* Tombol CTA sekunder menuju halaman katalog film streaming VoD */}
            <button
              type="button"
              onClick={() => onNavigate?.('/movies')}
              className="inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-vercel-card px-4 py-2.5 text-xs font-semibold text-neutral-200 transition-colors duration-200 hover:border-neutral-700 hover:bg-vercel-elevated hover:text-white active:scale-[0.98] sm:px-5 sm:py-3 sm:text-sm"
            >
              <Film className="h-4 w-4 text-sinemus-blue-light" aria-hidden="true" />
              <span>Katalog Streaming VoD</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
