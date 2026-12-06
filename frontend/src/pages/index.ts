/**
 * File barrel (Public Gateway) untuk seluruh halaman aplikasi Sinemus Screen.
 * Mengumpulkan dan mengekspor ulang seluruh komponen halaman publik, pengguna, dan admin
 * agar mudah diimpor dari `@/pages` oleh router utama.
 */

// Ekspor halaman utama beranda
export { HomePage } from './HomePage';
// Ekspor halaman katalog jadwal screening & event bioskop
export { EventsCataloguePage } from './EventsCataloguePage';
// Ekspor halaman katalog film streaming (VoD)
export { MoviesCataloguePage } from './MoviesCataloguePage';
// Ekspor halaman detail event bioskop dan pemesanan kursi
export { EventDetailPage } from './EventDetailPage';
// Ekspor halaman detail film VoD dan penyewaan
export { MovieDetailPage } from './MovieDetailPage';
// Ekspor halaman profil pengguna
export { ProfilePage } from './ProfilePage';
// Ekspor halaman daftar tiket bioskop dan akses film sewa milik pengguna
export { MyTicketsPage } from './MyTicketsPage';
// Ekspor halaman pemutar video streaming film (VoD)
export { WatchPage } from './WatchPage';
// Ekspor halaman fallback 404 (halaman tidak ditemukan)
export { NotFoundPage } from './NotFoundPage';
// Ekspor ulang seluruh halaman portal admin dari subdirektori ./admin
export * from './admin';
