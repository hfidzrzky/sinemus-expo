/**
 * Barrel Export Mocks — Domain Movies
 * Mengekspor seluruh handler MSW dan data fixture mock untuk pengembangan UI domain film tanpa backend.
 */

// Ekspor daftar request handler MSW untuk endpoint film VoD
export { moviesHandlers } from './handlers';
// Ekspor data fixture mock katalog dan detail film VoD
export { MOCK_MOVIES, MOCK_MOVIE_DETAILS } from './fixtures';
