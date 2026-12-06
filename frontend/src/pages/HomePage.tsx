/**
 * Halaman beranda utama (HomePage) Sinemus Screen.
 * Menampilkan tiga bagian utama: carousel hero banner promo, deretan kartu event screening bioskop,
 * serta deretan poster katalog film streaming (VoD).
 */

// React dan hook useRef untuk referensi kontainer animasi
import React, { useRef } from 'react';
// Notifikasi toast untuk umpan balik saat pengguna membuka banner, event, atau film
import { toast } from 'sonner';
// Hook animasi scroll reveal pada elemen halaman
import { useScrollReveal } from '@/hooks';
// Helper sanitasi URL eksternal agar aman dibuka di tab baru
import { getSafeExternalUrl } from '@/lib/utils';
// Komponen carousel banner hero, query banner aktif, dan tipe data BannerItem
import { HeroBannerCarousel, useBannersQuery, type BannerItem } from '@/features/banners';
// Komponen slider horizontal bergaya Netflix untuk deretan kartu event dan film
import { NetflixRowSlider } from '@/components/common';
// Komponen kartu event, empty state event, query daftar event, dan tipe EventSummary
import { EventCard, EmptyEventsState, useEventsQuery, type EventSummary } from '@/features/events';
// Komponen kartu film, query daftar film, empty state film, dan tipe MovieSummary
import { MovieCard, useMoviesQuery, EmptyMoviesState, type MovieSummary } from '@/features/movies';

// Properti yang diterima komponen HomePage
interface HomePageProps {
  /** Callback navigasi internal SPA saat pengguna memilih banner, event, film, atau tombol lihat semua */
  onNavigate?: (path: string) => void;
}

// Komponen utama halaman beranda Sinemus Screen
export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  // Referensi elemen root halaman untuk animasi scroll reveal
  const pageRef = useRef<HTMLDivElement>(null);
  // Mengambil daftar banner promosi aktif untuk carousel hero
  const { data: banners = [], isLoading: isBannersLoading } = useBannersQuery();
  // Mengambil daftar jadwal event screening dari server
  const { data: eventsData, isLoading: isEventsLoading } = useEventsQuery();
  // Mengekstrak array event dengan fallback array kosong saat data belum tersedia
  const events = eventsData?.events ?? [];
  // Mengambil daftar film VoD aktif dari server
  const { data: movies = [], isLoading: isMoviesLoading } = useMoviesQuery();

  // Menjalankan ulang animasi scroll reveal setelah data event dan film selesai dimuat
  useScrollReveal(pageRef, [isEventsLoading, isMoviesLoading]);

  // Handler saat pengguna mengklik banner di hero carousel sesuai link_type atau target_url
  const handleSelectBanner = (banner: BannerItem) => {
    if (banner.link_type === 'event' && banner.event_slug) {
      onNavigate?.(`/event/${banner.event_slug}`);
      toast.info(`Membuka screening: ${banner.title}`);
    } else if (banner.link_type === 'movie' && banner.movie_slug) {
      onNavigate?.(`/film/${banner.movie_slug}`);
      toast.info(`Membuka film: ${banner.title}`);
    } else if (banner.target_url) {
      const target = banner.target_url.trim();
      if (target.startsWith('/')) {
        onNavigate?.(target);
        return;
      }
      const safeExternal = getSafeExternalUrl(target);
      if (safeExternal) {
        window.open(safeExternal, '_blank', 'noopener,noreferrer');
      } else {
        onNavigate?.('/events');
      }
    } else {
      onNavigate?.('/events');
    }
  };

  // Handler saat kartu event screening dipilih menuju halaman detail pemesanan kursi
  const handleSelectEvent = (event: EventSummary) => {
    onNavigate?.(`/event/${event.slug}`);
    toast.info(`Membuka booking studio: ${event.title}`);
  };

  // Handler saat poster film VoD dipilih menuju halaman detail film
  const handleSelectMovie = (movie: MovieSummary) => {
    onNavigate?.(`/film/${movie.slug}`);
    toast.info(`Membuka detail film: ${movie.title}`);
  };

  return (
    <div ref={pageRef} className="pb-16">
      {/* SECTION 1: HERO BANNER CAROUSEL (Full-Width Layar Penuh) */}
      <section className="relative w-full">
        <HeroBannerCarousel
          banners={banners}
          isLoading={isBannersLoading}
          onSelectBanner={handleSelectBanner}
          onNavigate={onNavigate}
        />
      </section>

      {/* SECTION 2: EVENT SCREENING (16:9 Cinema Pass Cards) */}
      <section className="mt-6 w-full px-4 sm:mt-8 sm:px-6 md:pl-16 md:pr-6 lg:mt-10 lg:pl-20 lg:pr-8">
        {isEventsLoading ? (
          /* Placeholder skeleton slider saat daftar event masih dimuat */
          <NetflixRowSlider
            title="Event Screening"
            actionText="Lihat Semua Jadwal"
            onActionClick={() => onNavigate?.('/events')}
          >
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-[190px] w-[320px] shrink-0 animate-pulse rounded-2xl border border-neutral-800/80 bg-neutral-900/40 sm:w-[380px]"
              />
            ))}
          </NetflixRowSlider>
        ) : events.length > 0 ? (
          /* Slider kartu event screening yang tersedia */
          <NetflixRowSlider
            title="Event Screening"
            actionText="Lihat Semua Jadwal"
            onActionClick={() => onNavigate?.('/events')}
          >
            {events.map((event) => (
              <EventCard key={event.id} event={event} onSelect={handleSelectEvent} />
            ))}
          </NetflixRowSlider>
        ) : (
          /* Tampilan kosong ketika belum ada event screening aktif */
          <EmptyEventsState onExploreMovies={() => onNavigate?.('/movies')} />
        )}
      </section>

      {/* SECTION 3: FILM PILIHAN / VOD STREAMING */}
      <section className="mt-10 w-full px-4 sm:mt-14 sm:px-6 md:pl-16 md:pr-6 lg:mt-16 lg:pl-20 lg:pr-8">
        {isMoviesLoading ? (
          /* Placeholder skeleton slider saat daftar film VoD masih dimuat */
          <NetflixRowSlider
            title="Streaming Film"
            actionText="Lihat Semua Film"
            onActionClick={() => onNavigate?.('/movies')}
            gapClassName="gap-2.5 sm:gap-3.5"
          >
            {Array.from({ length: 7 }).map((_, i) => (
              <div key={i} className="w-[130px] shrink-0 sm:w-[155px] md:w-[170px] lg:w-[185px]">
                <div className="aspect-[2/3] w-full animate-pulse rounded-xl bg-neutral-900" />
              </div>
            ))}
          </NetflixRowSlider>
        ) : movies.length > 0 ? (
          /* Slider poster film VoD yang tersedia untuk disewa/ditonton */
          <NetflixRowSlider
            title="Streaming Film"
            actionText="Lihat Semua Film"
            onActionClick={() => onNavigate?.('/movies')}
            gapClassName="gap-2.5 sm:gap-3.5"
          >
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} onSelect={handleSelectMovie} />
            ))}
          </NetflixRowSlider>
        ) : (
          /* Tampilan kosong ketika belum ada film VoD tersedia */
          <EmptyMoviesState onExploreEvents={() => onNavigate?.('/events')} />
        )}
      </section>
    </div>
  );
};

// Ekspor default HomePage untuk kemudahan impor rute beranda
export default HomePage;
