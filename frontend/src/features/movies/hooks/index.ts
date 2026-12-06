/**
 * Barrel Export Hooks — Domain Movies
 * Mengekspor seluruh custom hook headless beserta tipe opsi dan nilai kembaliannya untuk domain film.
 */

// Ekspor hook hitung mundur masa sewa film beserta tipe opsi dan state-nya
export {
  useMovieRentalCountdown,
  type UseMovieRentalCountdownOptions,
  type MovieRentalCountdownState,
} from './useMovieRentalCountdown';

// Ekspor hook kontrol pemutar video streaming film beserta tipe opsi, state, kontrol, dan return-nya
export {
  useMovieWatchPlayer,
  type UseMovieWatchPlayerOptions,
  type MovieWatchPlayerState,
  type MovieWatchPlayerControls,
  type UseMovieWatchPlayerReturn,
} from './useMovieWatchPlayer';
