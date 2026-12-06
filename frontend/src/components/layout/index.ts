/**
 * @file index.ts
 * Berkas barrel (pintu ekspor publik) untuk seluruh komponen tata letak (layout) global aplikasi.
 */

// Mengekspor bilah navigasi utama (Navbar) di bagian atas layar
export { Navbar } from './Navbar';
// Mengekspor laci navigasi samping khusus perangkat seluler (MobileNavDrawer)
export { MobileNavDrawer } from './MobileNavDrawer';
// Mengekspor komponen Footer global beserta modal informasi legal dan panduan tiket
export { Footer } from './Footer';
// Mengekspor komponen pembungkus tata letak utama aplikasi (RootLayout)
export { RootLayout } from './RootLayout';
