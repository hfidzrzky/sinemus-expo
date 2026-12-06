/**
 * PUBLIC API GATEWAY — DOMAIN MOVIES
 * Pintu ekspor tunggal untuk seluruh tipe, query API, hook, komponen, utilitas, dan data mock domain film VoD.
 */

// Ekspor tipe data utama domain film VoD (ringkasan, detail, filter, sewa, dan akses streaming)
export type {
  MovieSummary,
  MovieDetail,
  MovieFilterParams,
  AgeRating,
  AccessModel,
  AccessStatus,
  CastMember,
  CastItem,
  MovieRentalPayload,
  MovieRentalResponse,
  MovieStreamAccess,
} from './types';

// Ekspor hook query daftar film beserta fungsi fetcher dan kunci cache-nya
export { useMoviesQuery, fetchMovies, MOVIES_QUERY_KEY } from './api/useMoviesQuery';
// Ekspor hook query detail film beserta fungsi fetcher dan kunci cache-nya
export {
  useMovieDetailQuery,
  fetchMovieDetail,
  MOVIE_DETAIL_QUERY_KEY,
} from './api/useMovieDetailQuery';
// Ekspor hook mutasi penyewaan film VoD beserta fungsi API dan tipe variabelnya
export {
  useRentMovieMutation,
  rentMovie,
  type RentMovieVariables,
} from './api/useRentMovieMutation';
// Ekspor hook query sesi streaming film beserta fungsi fetcher dan kunci cache-nya
export {
  useMovieStreamQuery,
  fetchMovieStreamAccess,
  MOVIE_STREAM_QUERY_KEY,
} from './api/useMovieStreamQuery';

// Ekspor custom hooks headless untuk hitung mundur sewa dan kontrol pemutar video HLS
export {
  useMovieRentalCountdown,
  type UseMovieRentalCountdownOptions,
  type MovieRentalCountdownState,
  useMovieWatchPlayer,
  type UseMovieWatchPlayerOptions,
  type MovieWatchPlayerState,
  type MovieWatchPlayerControls,
  type UseMovieWatchPlayerReturn,
} from './hooks';

// Ekspor komponen kartu film untuk katalog/grid film
export { MovieCard } from './components/MovieCard';
// Ekspor komponen state kosong saat katalog film belum tersedia
export { EmptyMoviesState, type EmptyMoviesStateProps } from './components/EmptyMoviesState';
// Ekspor komponen backdrop hero film untuk tata letak detail film klasik
export { MovieHeroBackdrop, type MovieHeroBackdropProps } from './components/MovieHeroBackdrop';
// Ekspor komponen hero banner film dengan efek parallax scroll dan sinopsis terintegrasi
export { MovieHeroBanner, type MovieHeroBannerProps } from './components/MovieHeroBanner';
// Ekspor komponen galeri foto adegan (Looks Film) beserta aliasnya
export {
  MovieHighlightsSection,
  MovieLooksFilmSection,
  type MovieHighlightsSectionProps,
} from './components/MovieHighlightsSection';
// Ekspor komponen seksi daftar sutradara dan pemeran film
export {
  MovieCastCrewSection,
  type MovieCastCrewSectionProps,
} from './components/MovieCastCrewSection';
// Ekspor komponen kartu sinopsis lengkap, sutradara, jaminan akses, dan daftar pemeran
export { MovieSynopsisCard, type MovieSynopsisCardProps } from './components/MovieSynopsisCard';
// Ekspor komponen modal transaksi penyewaan film VoD dengan voucher dan Midtrans Snap
export { MovieRentalModal, type MovieRentalModalProps } from './components/MovieRentalModal';
// Ekspor komponen pemutar film streaming aktif dengan manajemen token dan hitung mundur sewa
export { MovieWatchPlayer, type MovieWatchPlayerProps } from './components/MovieWatchPlayer';
// Ekspor utilitas pemformat durasi film ke format jam dan menit
export { formatMovieDuration } from './utils/formatters';
// Ekspor data fixture mock katalog dan detail film untuk pengembangan/pengujian
export { MOCK_MOVIES, MOCK_MOVIE_DETAILS } from './mocks/fixtures';
// Ekspor daftar MSW request handler untuk simulasi endpoint API film
export { moviesHandlers } from './mocks';
// Ekspor state penyimpanan in-memory status sewa film untuk sesi mock interaktif
export { mockUserRentalsState } from './mocks/handlers';
