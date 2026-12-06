/**
 * Barrel export kumpulan komponen formulir dan utilitas manajemen film VoD pada panel admin.
 */

// Mengekspor tab input metadata dan sinopsis film
export * from './MovieTabMetadata';
// Mengekspor tab pengaturan model akses, tarif sewa, dan publikasi film
export * from './MovieTabPricing';
// Mengekspor tab unggah aset gambar poster dan backdrop film
export * from './MovieTabMediaAssets';
// Mengekspor tab konfigurasi UID video Cloudflare Stream (full movie & trailer)
export * from './MovieTabStreamConfig';
// Mengekspor komponen pengunggah galeri foto adegan (look film) dengan drag-and-drop
export * from './MovieLookFilmsUploader';
// Mengekspor modal uji putar pratinjau video Cloudflare Stream
export * from './AdminStreamTestModal';
