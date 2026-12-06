/**
 * Public API Gateway (barrel file) untuk fitur Admin.
 * Mengekspor seluruh tipe, mock, API hooks, custom hooks, komponen UI, dan utilitas domain admin
 * agar impor dari luar fitur cukup melalui `@/features/admin`.
 */

// Ekspor seluruh definisi tipe dan interface domain admin
export * from './types';
// Ekspor data fixture dan MSW handlers untuk kebutuhan mocking/pengujian admin
export * from './mocks';
// Ekspor seluruh TanStack Query hooks (queries & mutations) untuk komunikasi API admin
export * from './api';
// Ekspor seluruh custom headless hooks milik fitur admin
export * from './hooks';
// Ekspor komponen tata letak panel admin (sidebar, header, shell)
export * from './components/layout';
// Ekspor komponen analitik dan ringkasan dashboard admin
export * from './components/dashboard';
// Ekspor komponen manajemen event dan penayangan bioskop
export * from './components/events';
// Ekspor komponen manajemen katalog film VoD
export * from './components/movies';
// Ekspor komponen manajemen hak akses sewa film (movie access)
export * from './components/movie-access';
// Ekspor komponen audit transaksi dan daftar pesanan
export * from './components/orders';
// Ekspor komponen manajemen voucher dan kode promo
export * from './components/vouchers';
// Ekspor komponen manajemen banner sorotan beranda
export * from './components/banners';
// Ekspor komponen manajemen pengguna dan peran akses
export * from './components/users';
// Ekspor komponen mobile QR scanner dan check-in tiket di venue
export * from './components/scanner';
// Ekspor komponen antarmuka umum yang dipakai lintas modul admin
export * from './components/common';
// Ekspor komponen pengaturan kebijakan bisnis, kontak publik, dan kontrol darurat
export * from './components/settings';
// Ekspor fungsi utilitas pembantu domain admin
export * from './utils';
