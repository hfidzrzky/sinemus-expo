/**
 * Barrel export untuk seluruh komponen tata letak (layout) dan proteksi rute panel admin.
 */

// Ekspor komponen sidebar navigasi utama admin (desktop & drawer mobile)
export * from './AdminSidebar';
// Ekspor komponen bilah atas (topbar) admin berisi breadcrumb dan tombol logout
export * from './AdminTopBar';
// Ekspor kerangka layout utama admin yang menggabungkan sidebar, topbar, dan area konten
export * from './AdminLayout';
// Ekspor komponen guard otorisasi peran super_admin untuk seluruh halaman admin
export * from './AdminRouteGuard';
