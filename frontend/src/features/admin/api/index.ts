/**
 * Barrel file untuk seluruh API hooks (TanStack Query & Mutation) fitur Admin.
 * Menggabungkan ekspor query dan mutation dari seluruh sub-domain panel admin.
 */

// Ekspor query statistik dan grafik analitik dashboard admin
export * from './useDashboardStatsQuery';
// Ekspor query daftar event pemutaran bioskop admin
export * from './useAdminEventsQuery';
// Ekspor query detail satu event pemutaran bioskop admin
export * from './useAdminEventDetailQuery';
// Ekspor mutation CRUD event, penambahan jadwal, dan generate peta kursi
export * from './useEventMutations';
// Ekspor query daftar katalog film VoD admin
export * from './useAdminMoviesQuery';
// Ekspor query detail satu film VoD admin
export * from './useAdminMovieDetailQuery';
// Ekspor mutation CRUD film VoD admin
export * from './useMovieMutations';
// Ekspor query daftar hak akses sewa film (movie access) admin
export * from './useAdminMovieAccessQuery';
// Ekspor mutation pemberian dan pencabutan hak akses sewa film manual
export * from './useMovieAccessMutations';
// Ekspor query daftar transaksi pesanan admin
export * from './useAdminOrdersQuery';
// Ekspor query detail transaksi satu pesanan admin
export * from './useAdminOrderDetailQuery';
// Ekspor mutation kirim ulang notifikasi transaksi (email/WhatsApp)
export * from './useResendOrderNotificationMutation';
// Ekspor query daftar voucher dan promo admin
export * from './useAdminVouchersQuery';
// Ekspor mutation CRUD, toggle status, dan pemulihan voucher promo
export * from './useVoucherMutations';
// Ekspor query daftar slide hero banner beranda admin
export * from './useAdminBannersQuery';
// Ekspor mutation CRUD dan pengaturan ulang urutan hero banner
export * from './useBannerMutations';
// Ekspor query daftar pengguna terdaftar dan ringkasan status akun
export * from './useAdminUsersQuery';
// Ekspor query detail profil pengguna beserta riwayat transaksi dan akses VoD
export * from './useAdminUserDetailQuery';
// Ekspor mutation pembaruan peran pengguna (customer / super_admin)
export * from './useUpdateUserRoleMutation';
// Ekspor mutation validasi QR e-tiket pada gate scanner
export * from './useValidateTicketQrMutation';
// Ekspor query daftar sesi operasional jadwal pada QR scanner
export * from './useScannerSessionsQuery';
// Ekspor mutation verifikasi UID video Cloudflare Stream
export * from './useVerifyStreamUid';
// Ekspor mutation pembuatan token pratinjau bertanda tangan Cloudflare Stream
export * from './useGenerateStreamPreviewToken';
// Ekspor mutation unggah langsung dan penghapusan gambar Cloudflare Images
export * from './useCloudflareImageMutations';
// Ekspor query dan mutation pengaturan sistem (kebijakan bisnis, kontak publik, kontrol darurat)
export * from './useSettingsQueries';
