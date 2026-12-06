/**
 * @file CinemaMaintenanceScreen.tsx
 * Berkas ini mendefinisikan tampilan layar penuh saat platform Sinemus Screen berada dalam mode pemeliharaan (maintenance).
 * Menampilkan pesan pemeliharaan dari admin, tombol muat ulang status layanan, tautan konsultasi WhatsApp, serta media sosial resmi.
 */

// Mengimpor React untuk deklarasi tipe komponen JSX
import React from 'react';
// Mengimpor ikon clapperboard bioskop, pesan WhatsApp, dan muat ulang dari lucide-react
import { Clapperboard, MessageCircle, RotateCcw } from 'lucide-react';
// Mengimpor helper sanitasi URL eksternal agar tautan media sosial aman dari protokol berbahaya
import { getSafeExternalUrl } from '@/lib/utils';
// Mengimpor tipe data kontak publik dari domain admin
import type { PublicSettingsData } from '@/features/admin';

/**
 * Properti (props) untuk komponen CinemaMaintenanceScreen.
 */
export interface CinemaMaintenanceScreenProps {
  /** Pesan pemeliharaan khusus dari backend/admin */
  message?: string;
  /** Timestamp waktu server opsional dari respons API */
  serverTime?: string;
  /** Konfigurasi kontak publik (nomor WhatsApp admin, template pesan, tautan media sosial) */
  publicContact?: PublicSettingsData['public_contact'];
  /** Handler ketika pengguna menekan tombol muat ulang pemeriksaan kesiapan layanan */
  onRefresh?: () => void;
}

/**
 * Komponen layar penuh (overlay) untuk mode pemeliharaan sistem Sinemus Screen.
 * Menyediakan informasi gangguan sementara dan saluran komunikasi langsung ke admin.
 */
export function CinemaMaintenanceScreen({
  message,
  publicContact,
  onRefresh = () => window.location.reload(),
}: CinemaMaintenanceScreenProps): React.JSX.Element {
  // Menentukan pesan pemeliharaan yang ditampilkan dengan fallback teks bawaan jika kosong
  const displayMessage =
    message?.trim() ||
    'Sistem Sinemus sedang dalam pemeliharaan berkala untuk peningkatan performa dan stabilitas layanan pemutaran. Akses penonton sementara waktu dialihkan.';

  // Mengambil nomor WhatsApp admin dari pengaturan publik atau nilai cadangan
  const whatsappNumber = publicContact?.whatsapp_admin_number || '6281234567890';
  // Membersihkan karakter non-digit agar format nomor sesuai dengan API tautan wa.me
  const cleanPhone = whatsappNumber.replace(/\D/g, '');
  // Menentukan teks pesan otomatis saat pengguna membuka tautan konsultasi WhatsApp
  const template =
    publicContact?.whatsapp_prefill_template ||
    'Halo Admin Sinemus, saya ingin menanyakan perihal pemeliharaan sistem...';
  // Membentuk URL WhatsApp lengkap yang telah di-encode untuk query parameter
  const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(template)}`;

  // Mengambil dan memvalidasi URL media sosial resmi dari kontak publik
  const socialMedia = publicContact?.social_media || {};
  const instagramUrl = getSafeExternalUrl(socialMedia.instagram);
  const tiktokUrl = getSafeExternalUrl(socialMedia.tiktok);
  const youtubeUrl = getSafeExternalUrl(socialMedia.youtube);

  return (
    // Kontainer layar penuh dengan z-index tertinggi agar menutup seluruh antarmuka aplikasi
    <div
      role="main"
      aria-label="Layar Pemeliharaan Sistem Sinemus"
      className="fixed inset-0 z-[9999] flex h-screen w-screen select-none flex-col justify-between overflow-hidden bg-black text-white selection:bg-[#0066FF] selection:text-white"
    >
      {/* 0. Latar Belakang Gambar Bioskop Sinematik & Lapisan Gradien Gelap */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <img
          src="/images/maintenace/cinema-maintenance-bg.jpg"
          alt=""
          className="h-full w-full scale-105 object-cover object-center opacity-45"
        />
        {/* Lapisan gradien gelap untuk menjaga keterbacaan teks di atas gambar */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/70 to-black/55" />
      </div>

      {/* 1. Bilah Header Atas: Logo dan Nama Merek SINEMUS SCREEN */}
      <header className="relative z-10 flex w-full items-center justify-center pt-8 sm:pt-10">
        <div className="flex items-center gap-2.5">
          <img src="/sinemus-logo.png" alt="Sinemus Logo" className="h-8 w-8 object-contain" />
          <span className="font-display text-sm font-bold tracking-tight text-white">
            SINEMUS SCREEN
          </span>
        </div>
      </header>

      {/* 3. Konten Utama Tengah: Kartu Informasi Pemeliharaan */}
      <main className="relative z-10 flex w-full flex-1 flex-col items-center justify-center px-4 py-6 text-center sm:px-6">
        <div className="w-full max-w-xl">
          {/* Ikon Clapperboard Bioskop Minimalis */}
          <div className="mx-auto mb-4 flex justify-center">
            <Clapperboard className="h-11 w-11 stroke-[1.5] text-amber-400" />
          </div>

          {/* Judul dan Subjudul Status Pemeliharaan */}
          <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Layar Sedang Dipersiapkan
          </h1>
          <p className="mx-auto mt-2.5 max-w-md font-sans text-xs leading-relaxed text-neutral-400 sm:text-sm">
            Kami sedang menyelaraskan infrastruktur pemutaran dan sistem tiket untuk kenyamanan
            sinematik terbaik Anda.
          </p>

          {/* Kotak Pesan Kustom dari Admin dengan Dukungan Baris Baru */}
          <div className="my-6 w-full rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-center backdrop-blur-md sm:p-6">
            <p className="whitespace-pre-line font-sans text-xs leading-relaxed text-neutral-300 sm:text-sm">
              &ldquo;{displayMessage}&rdquo;
            </p>
          </div>

          {/* Tombol Aksi Ganda: Muat Ulang dan Hubungi WhatsApp */}
          <div className="flex w-full flex-col gap-3 sm:flex-row">
            {/* Tombol untuk memeriksa kembali kesiapan sistem */}
            <button
              type="button"
              onClick={onRefresh}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-700 bg-neutral-900/90 px-5 py-3 font-sans text-xs font-semibold text-white transition-colors hover:border-neutral-500 hover:bg-neutral-800 active:scale-[0.98]"
            >
              <RotateCcw className="h-4 w-4 text-neutral-400" />
              <span>Periksa Kesiapan Layar</span>
            </button>

            {/* Tautan eksternal menuju obrolan WhatsApp admin */}
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-5 py-3 font-sans text-xs font-semibold text-white transition-colors hover:bg-emerald-500 active:scale-[0.98]"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Konsultasi WhatsApp</span>
            </a>
          </div>
        </div>
      </main>

      {/* 4. Footer Bawah: Tautan Media Sosial Resmi & Hak Cipta */}
      <footer className="relative z-10 flex flex-col items-center justify-center pb-6 text-center text-xs text-neutral-500 sm:pb-8">
        {/* Tampilkan daftar tautan media sosial jika minimal satu URL valid tersedia */}
        {(instagramUrl || tiktokUrl || youtubeUrl) && (
          <div className="mb-3 flex items-center gap-5 font-sans text-xs text-neutral-400">
            {instagramUrl && (
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                Instagram
              </a>
            )}
            {tiktokUrl && (
              <a
                href={tiktokUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                TikTok
              </a>
            )}
            {youtubeUrl && (
              <a
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                YouTube
              </a>
            )}
          </div>
        )}

        {/* Teks Hak Cipta Dinamis Berdasarkan Tahun Berjalan */}
        <p className="font-sans text-[11px] text-neutral-600">
          &copy; {new Date().getFullYear()} Sinemus Screen. Hak Cipta Dilindungi Undang-Undang.
        </p>
      </footer>
    </div>
  );
}
