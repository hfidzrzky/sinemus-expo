/**
 * File barrel (Public Gateway) untuk seluruh halaman portal admin Sinemus Screen.
 * Mengekspor ulang setiap halaman manajemen dan operasional admin agar dapat
 * diakses terpusat melalui `@/pages/admin` maupun `@/pages`.
 */

// Halaman ringkasan analitik dan KPI utama admin
export * from './AdminDashboardPage';
// Halaman daftar dan pengelolaan event screening bioskop
export * from './AdminEventsPage';
// Halaman form pembuatan dan penyuntingan event screening
export * from './AdminEventEditorPage';
// Halaman daftar dan pengelolaan katalog film VoD
export * from './AdminMoviesPage';
// Halaman form pembuatan dan penyuntingan film VoD
export * from './AdminMovieEditorPage';
// Halaman manajemen akses penyewaan dan whitelist VoD pengguna
export * from './AdminMovieAccessPage';
// Halaman riwayat transaksi, audit keuangan, dan ekspor CSV
export * from './AdminOrdersPage';
// Halaman daftar dan pengelolaan kode voucher promo
export * from './AdminVouchersPage';
// Halaman form pembuatan dan penyuntingan voucher promo
export * from './AdminVoucherEditorPage';
// Halaman daftar dan pengelolaan banner promosi hero
export * from './AdminBannersPage';
// Halaman form pembuatan dan penyuntingan banner promosi hero
export * from './AdminBannerEditorPage';
// Halaman direktori pengguna dan tata kelola peran staf
export * from './AdminUsersPage';
// Halaman pengaturan platform, kebijakan bisnis, dan kontrol darurat
export * from './AdminSettingsPage';
// Halaman mobile QR gate scanner untuk verifikasi e-tiket venue
export * from './AdminScannerPage';
