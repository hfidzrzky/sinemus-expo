/**
 * Barrel Export Mocks — Domain Tickets
 * Mengekspor seluruh data fixture mock dan MSW request handlers untuk simulasi endpoint tiket & film pengguna.
 */

// Ekspor data contoh daftar tiket, detail tiket, dan daftar film sewa pengguna
export { mockTicketItems, mockTicketDetails, mockFilmRentals } from './fixtures';
// Ekspor daftar MSW request handler untuk endpoint tiket dan akses film pengguna
export { ticketsHandlers } from './handlers';
