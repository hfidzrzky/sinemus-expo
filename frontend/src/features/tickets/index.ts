/**
 * PUBLIC API GATEWAY — DOMAIN TICKETS & ACCESS
 * Seluruh impor lintas domain wajib melalui gateway ini.
 * Menyediakan ekspor terpusat untuk tipe, query API, custom hooks, komponen, dan data mock domain tiket & sewa film.
 */

// Ekspor seluruh tipe data dan status domain tiket serta film sewa
export type {
  TicketItem,
  TicketDetail,
  MyFilmRentalItem,
  TicketFilterStatus,
  EventType,
  TicketPaymentStatus,
  TicketCheckinStatus,
} from './types';

// Ekspor hook query daftar tiket pengguna beserta fungsi fetcher dan kunci cache-nya
export { useMyTicketsQuery, fetchMyTickets, MY_TICKETS_QUERY_KEY } from './api/useMyTicketsQuery';

// Ekspor hook query detail e-tiket beserta fungsi fetcher dan kunci cache-nya
export {
  useTicketDetailQuery,
  fetchTicketDetail,
  TICKET_DETAIL_QUERY_KEY,
} from './api/useTicketDetailQuery';

// Ekspor hook query daftar film sewa aktif pengguna beserta fungsi fetcher dan kunci cache-nya
export { useMyFilmsQuery, fetchMyFilms, MY_FILMS_QUERY_KEY } from './api/useMyFilmsQuery';
// Ekspor hook pengunduh file PDF resmi e-tiket bioskop
export { useDownloadTicketPdf } from './hooks/useDownloadTicketPdf';
// Ekspor hook penghitung jumlah tiket dan film sewa aktif murni pengguna
export {
  useTicketsAndFilmsCount,
  type TicketsAndFilmsCount,
} from './hooks/useTicketsAndFilmsCount';

// Ekspor komponen pembungkus kartu tiket (orchestrator)
export { TicketCard, type TicketCardProps } from './components/TicketCard';
// Ekspor komponen kartu e-tiket screening reguler beserta tombol QR dan PDF
export { RegularTicketCard, type RegularTicketCardProps } from './components/RegularTicketCard';
// Ekspor komponen modal penampil QR Code e-tiket untuk check-in di venue
export {
  RegularTicketQrModal,
  type RegularTicketQrModalProps,
} from './components/RegularTicketQrModal';
// Ekspor komponen banner tagihan pembayaran tertunda dengan countdown penguncian kursi
export {
  PendingPaymentBanner,
  type PendingPaymentBannerProps,
} from './components/PendingPaymentBanner';
// Ekspor komponen kartu akses film sewa VoD dengan sisa waktu aktif
export { FilmRentalCard, type FilmRentalCardProps } from './components/FilmRentalCard';

// Ekspor data fixture mock dan MSW handlers untuk domain tiket dan akses sewa
export { mockTicketItems, mockTicketDetails, mockFilmRentals, ticketsHandlers } from './mocks';
