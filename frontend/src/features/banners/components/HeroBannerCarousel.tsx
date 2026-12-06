/**
 * Komponen Carousel Hero Banner.
 * Menampilkan slide banner promosi/sorotan utama menggunakan Embla Carousel dengan dukungan auto-slide,
 * mode tampilan (rich_content, spotlight, image_only), skeleton loading, serta fallback empty state.
 */

// Mengimpor React beserta hook state, lifecycle, dan memoization callback
import React, { useState, useEffect, useCallback } from 'react';
// Mengimpor hook Embla Carousel untuk interaksi geser slide yang halus
import useEmblaCarousel from 'embla-carousel-react';
// Mengimpor ikon navigasi slide dan tombol aksi CTA dari lucide-react
import { ChevronLeft, ChevronRight, Ticket, ArrowRight } from 'lucide-react';
// Mengimpor utilitas penggabung class Tailwind secara kondisional
import { cn } from '@/lib/utils';
// Mengimpor helper pemformat durasi film (menit ke jam/menit) dari domain events
import { formatMovieDuration } from '@/features/events';
// Mengimpor helper dan konstanta media query untuk menghormati preferensi reduced-motion sistem
import { prefersReducedMotion, REDUCED_MOTION_QUERY } from '@/lib/motion';
// Mengimpor tipe struktur item banner
import type { BannerItem } from '../types';
// Mengimpor komponen tampilan kosong saat data banner belum tersedia
import { HeroBannerEmptyState } from './HeroBannerEmptyState';

// Mendefinisikan tipe props untuk komponen HeroBannerCarousel
interface HeroBannerCarouselProps {
  banners: BannerItem[];
  isLoading?: boolean;
  onSelectBanner?: (banner: BannerItem) => void;
  onNavigate?: (path: string) => void;
}

// Mengekspor komponen carousel hero banner utama
export const HeroBannerCarousel: React.FC<HeroBannerCarouselProps> = ({
  banners,
  isLoading = false,
  onSelectBanner,
  onNavigate,
}) => {
  // Menginisialisasi Embla Carousel dengan loop tak terbatas dan durasi transisi 30
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    duration: 30,
  });

  // Menyimpan indeks slide banner yang sedang aktif untuk indikator dots
  const [selectedIndex, setSelectedIndex] = useState(0);
  // Menandai apakah kursor pengguna sedang berada di atas area carousel (untuk menjeda auto-slide)
  const [isHovered, setIsHovered] = useState(false);
  // Menandai apakah fokus keyboard sedang berada di dalam carousel (untuk aksesibilitas auto-slide)
  const [isFocusedWithin, setIsFocusedWithin] = useState(false);
  // Menyimpan preferensi pengguna terkait pengurangan animasi (prefers-reduced-motion)
  const [isReducedMotion, setIsReducedMotion] = useState(() => prefersReducedMotion());

  // Memantau perubahan preferensi prefers-reduced-motion pada browser secara real-time
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(REDUCED_MOTION_QUERY);
    const onChange = (event: MediaQueryListEvent) => setIsReducedMotion(event.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  // Menyinkronkan indeks slide aktif dari Embla ke state komponen
  // Synchronize active dot index
  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  // Mendaftarkan listener event select dan reInit pada instance Embla Carousel
  useEffect(() => {
    if (!emblaApi) return;

    emblaApi.on('select', onSelect);
    emblaApi.on('reInit', onSelect);

    const frameId = requestAnimationFrame(onSelect);

    return () => {
      cancelAnimationFrame(frameId);
      emblaApi.off('select', onSelect);
      emblaApi.off('reInit', onSelect);
    };
  }, [emblaApi, onSelect]);

  // Menjalankan auto-slide setiap 5 detik; dijeda saat hover, fokus keyboard, atau reduced-motion aktif
  // Auto-slide every 5 seconds; paused on hover, keyboard focus, or reduced motion
  useEffect(() => {
    if (!emblaApi || isHovered || isFocusedWithin || isReducedMotion || banners.length <= 1) {
      return;
    }

    const interval = setInterval(() => {
      emblaApi.scrollNext();
    }, 5000);

    return () => clearInterval(interval);
  }, [emblaApi, isHovered, isFocusedWithin, isReducedMotion, banners.length]);

  // Handler untuk menggeser carousel ke slide sebelumnya
  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  // Handler untuk menggeser carousel ke slide berikutnya
  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  // Handler untuk melompat langsung ke indeks slide tertentu saat dot indikator diklik
  const scrollTo = useCallback(
    (index: number) => {
      if (emblaApi) emblaApi.scrollTo(index);
    },
    [emblaApi]
  );

  // Menampilkan placeholder skeleton saat data banner masih dalam proses pemuatan
  // Skeleton Loading State
  if (isLoading) {
    return (
      <div className="relative h-[380px] w-full animate-pulse overflow-hidden bg-neutral-900 sm:h-[460px] md:h-[540px] lg:h-[620px] xl:h-[680px]">
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-end">
          <div className="w-full max-w-lg space-y-3 px-4 pb-9 sm:px-6 sm:pb-12 md:pb-16 md:pl-16 md:pr-6 lg:pl-20 lg:pr-8">
            <div className="h-7 w-52 rounded-xl bg-neutral-800 sm:h-9 sm:w-80" />
            <div className="h-4 w-72 rounded bg-neutral-800 sm:w-96" />
            <div className="h-9 w-36 rounded-xl bg-neutral-800" />
          </div>
        </div>
      </div>
    );
  }

  // Menampilkan komponen empty state apabila tidak ada banner aktif yang tersedia
  if (!banners || banners.length === 0) {
    return <HeroBannerEmptyState onNavigate={onNavigate} />;
  }

  return (
    <div
      className="group relative w-full select-none overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setIsFocusedWithin(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusedWithin(false);
        }
      }}
      role="region"
      aria-roledescription="carousel"
      aria-label="Hero Showcase Banner"
    >
      {/* Viewport Embla Carousel dan daftar slide banner */}
      {/* Embla Viewport */}
      <div ref={emblaRef} className="w-full overflow-hidden bg-black">
        <div className="flex">
          {banners.map((banner, index) => {
            // Menentukan mode tampilan tiap slide banner
            const isImageOnly = banner.display_mode === 'image_only';
            const isRichContent = banner.display_mode === 'rich_content';
            const showCinematicMetadata = !isImageOnly && !isRichContent;

            return (
              <div
                key={banner.id}
                className="relative h-[380px] min-w-0 flex-[0_0_100%] overflow-hidden bg-neutral-950 sm:h-[460px] md:h-[540px] lg:h-[620px] xl:h-[680px]"
              >
                {/* Gambar latar banner utama dengan eager loading pada slide pertama */}
                {/* Background Image (Tanpa zoom hover agar gambar banner tetap tenang & stabil) */}
                <img
                  src={banner.image_url}
                  alt={banner.title || 'Sinemus Cinematic Banner'}
                  className="h-full w-full object-cover object-center"
                  loading={index === 0 ? 'eager' : 'lazy'}
                />

                {/* Lapisan overlay gelap dan gradasi bawah agar teks mudah dibaca */}
                {/* Scrim Overlays */}
                <div className="pointer-events-none absolute inset-0 z-10 bg-black/40" />
                {/* Bottom Shadow Overlay for seamless background transition */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-32 bg-gradient-to-t from-black via-black/80 to-transparent sm:h-48 md:h-56" />

                {/* Blok konten overlay: menampilkan teks & tombol CTA atau area klik penuh untuk mode image_only */}
                {/* Rich Content / Spotlight Mode Overlay */}
                {!isImageOnly ? (
                  /* Content Layer (Aligned with full-width layout) */
                  <div className="absolute inset-0 z-20 flex flex-col justify-end">
                    <div className="w-full px-4 pb-9 sm:px-6 sm:pb-12 md:pb-16 md:pl-16 md:pr-6 lg:pb-20 lg:pl-20 lg:pr-8">
                      <div className="max-w-xl space-y-2 sm:space-y-3 lg:max-w-2xl">
                        {/* Badge promo/kategori banner apabila tersedia */}
                        {/* Cinematic Eyebrow Badge (Inputan Admin badge_text) */}
                        {banner.badge_text && (
                          <div className="flex items-center">
                            <span className="inline-flex items-center rounded-full border border-white/15 bg-white/[0.08] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-white shadow-sm backdrop-blur-md sm:px-3.5 sm:py-1 sm:text-[11px]">
                              {banner.badge_text}
                            </span>
                          </div>
                        )}

                        {/* Baris metadata sinematik film (rating usia, tahun rilis, durasi, genre) */}
                        {/* Cinematic Metadata Tags (Diatas Judul) */}
                        <div className="flex flex-wrap items-center gap-2">
                          {showCinematicMetadata && banner.age_rating && (
                            <span className="rounded border border-neutral-700 bg-neutral-900 px-1.5 py-0.5 font-mono text-[10px] font-bold text-white shadow-sm">
                              {banner.age_rating}
                            </span>
                          )}

                          {showCinematicMetadata && banner.release_year && (
                            <span className="font-mono text-[11px] font-semibold text-neutral-200 sm:text-xs">
                              {banner.release_year}
                            </span>
                          )}

                          {showCinematicMetadata && banner.duration_minutes && (
                            <>
                              {(banner.age_rating || banner.release_year) && (
                                <span className="text-neutral-500">•</span>
                              )}
                              <span className="font-mono text-[11px] font-semibold text-neutral-200 sm:text-xs">
                                {formatMovieDuration(banner.duration_minutes)}
                              </span>
                            </>
                          )}

                          {showCinematicMetadata && banner.genre && (
                            <>
                              {(banner.release_year || banner.duration_minutes) && (
                                <span className="text-neutral-500">•</span>
                              )}
                              <span className="font-mono text-[11px] font-semibold text-neutral-300 sm:text-xs">
                                {banner.genre}
                              </span>
                            </>
                          )}
                        </div>

                        {/* Judul utama banner */}
                        {/* Title */}
                        {banner.title && (
                          <h2 className="line-clamp-1 font-display text-lg font-bold leading-snug tracking-tight text-white sm:line-clamp-2 sm:text-2xl md:text-3xl lg:text-4xl">
                            {banner.title}
                          </h2>
                        )}

                        {/* Subjudul atau ringkasan singkat banner */}
                        {/* Subtitle / Synopsis */}
                        {banner.subtitle && (
                          <p className="line-clamp-1 max-w-sm text-xs leading-relaxed text-neutral-300 sm:line-clamp-3 sm:max-w-lg sm:text-sm md:text-base">
                            {banner.subtitle}
                          </p>
                        )}

                        {/* Tombol aksi utama untuk menavigasi atau membuka detail banner */}
                        {/* CTA Button */}
                        <div className="pt-1.5 sm:pt-2">
                          <button
                            type="button"
                            onClick={() => onSelectBanner?.(banner)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-sinemus-blue px-3.5 py-2 text-xs font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-sinemus-blue-hover active:scale-[0.98] sm:rounded-xl sm:px-5 sm:py-2.5 sm:text-sm"
                          >
                            <Ticket className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                            <span>{banner.button_text || 'Pesan Tiket Sekarang'}</span>
                            <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Area klik penuh untuk mode image_only dengan tombol petunjuk saat hover/fokus */
                  /* Image-Only Mode Overlay & Click Action */
                  <button
                    type="button"
                    onClick={() => onSelectBanner?.(banner)}
                    className="absolute inset-0 z-20 h-full w-full cursor-pointer text-left opacity-0 transition-opacity duration-300 hover:opacity-100 focus-visible:opacity-100"
                    aria-label={banner.title || 'Buka tautan banner'}
                  >
                    <div className="flex h-full w-full items-end justify-end px-4 pb-8 sm:px-6 sm:pb-12 md:pb-16 md:pl-16 md:pr-6 lg:pl-20 lg:pr-8">
                      <div className="inline-flex items-center gap-2 rounded-xl border border-neutral-700 bg-black/90 px-4 py-2 text-xs font-semibold text-white">
                        <span>{banner.button_text || 'Lihat Detail'}</span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#0066FF]" />
                      </div>
                    </div>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Tombol navigasi kiri/kanan (desktop) dan indikator dots jika banner lebih dari satu */}
      {/* Floating Left / Right Navigation Buttons (Desktop) */}
      {banners.length > 1 && (
        <>
          {/* Tombol navigasi ke slide sebelumnya */}
          <button
            type="button"
            onClick={scrollPrev}
            aria-label="Slide sebelumnya"
            className="absolute left-4 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-800 bg-black/90 text-white opacity-0 transition-[opacity,background-color,color,transform] duration-200 hover:bg-neutral-800 hover:text-sinemus-blue focus-visible:opacity-100 active:scale-90 group-focus-within:opacity-100 group-hover:opacity-100 sm:flex lg:left-6"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          {/* Tombol navigasi ke slide berikutnya */}
          <button
            type="button"
            onClick={scrollNext}
            aria-label="Slide berikutnya"
            className="absolute right-4 top-1/2 z-30 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-neutral-800 bg-black/90 text-white opacity-0 transition-[opacity,background-color,color,transform] duration-200 hover:bg-neutral-800 hover:text-sinemus-blue focus-visible:opacity-100 active:scale-90 group-focus-within:opacity-100 group-hover:opacity-100 sm:flex lg:right-6"
          >
            <ChevronRight className="h-6 w-6" />
          </button>

          {/* Indikator titik halaman slide untuk berpindah langsung ke slide tertentu */}
          {/* Dots Indicator */}
          <div className="absolute bottom-3.5 right-3.5 z-30 flex items-center gap-1 rounded-full border border-neutral-800 bg-black/90 p-1 sm:bottom-10 sm:right-6 sm:gap-1.5 sm:p-1.5 lg:right-8">
            {banners.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => scrollTo(idx)}
                aria-label={`Pindah ke slide ${idx + 1}`}
                className={cn(
                  'h-1.5 rounded-full transition-[width,background-color] duration-300 sm:h-2',
                  selectedIndex === idx
                    ? 'w-5 bg-sinemus-blue sm:w-6'
                    : 'w-1.5 bg-neutral-600 hover:bg-neutral-400 sm:w-2'
                )}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};
