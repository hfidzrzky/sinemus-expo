/**
 * @file RootLayout.tsx
 * Berkas ini mendefinisikan kerangka tata letak utama (RootLayout) aplikasi Sinemus Screen.
 * Mengatur integrasi Navbar, MobileNavDrawer, QuickSearchModal, Footer, banner pengumuman darurat,
 * pengalihan penuh ke layar pemeliharaan untuk non-admin, serta mode nonton sinema bebas distraksi (`/watch/`).
 */

// Mengimpor React dan hook useState untuk mengelola state buka/tutup modal pencarian dan drawer mobile
import React, { useState } from 'react';
// Mengimpor utilitas notifikasi toast dari sonner
import { toast } from 'sonner';
// Mengimpor komponen bilah navigasi atas
import { Navbar } from './Navbar';
// Mengimpor komponen laci navigasi khusus perangkat mobile
import { MobileNavDrawer } from './MobileNavDrawer';
// Mengimpor komponen footer global
import { Footer } from './Footer';
// Mengimpor modal pencarian cepat lintas katalog
import { QuickSearchModal } from '@/components/common/QuickSearchModal';
// Mengimpor banner pengumuman darurat/operasional
import { EmergencyAnnouncementBanner } from '@/components/common/EmergencyAnnouncementBanner';
// Mengimpor banner pratinjau khusus Super Admin saat pemeliharaan aktif
import { AdminMaintenancePreviewBanner } from '@/components/common/AdminMaintenancePreviewBanner';
// Mengimpor layar penuh mode pemeliharaan untuk penonton publik
import { CinemaMaintenanceScreen } from '@/components/common/CinemaMaintenanceScreen';
// Mengimpor query pengaturan publik dan mutasi kontrol darurat dari domain admin
import { usePublicSettingsQuery, useUpdateEmergencyControlsMutation } from '@/features/admin';
// Mengimpor utilitas penggabungan class Tailwind
import { cn } from '@/lib/utils';
// Mengimpor tipe User dari public gateway domain auth
import type { User } from '@/features/auth';

/**
 * Properti (props) untuk komponen RootLayout.
 */
interface RootLayoutProps {
  /** Konten halaman aktif yang dirender di dalam layout utama */
  children?: React.ReactNode;
  /** Data pengguna terautentikasi saat ini (null/undefined jika tamu) */
  currentUser?: User | null;
  /** Jumlah tiket aktif (properti legacy cadangan) */
  activeTicketCount?: number;
  /** Total jumlah tiket dan sewa film aktif pengguna */
  totalActiveCount?: number;
  /** Path rute URL yang sedang aktif */
  currentPath?: string;
  /** Callback navigasi rute SPA */
  onNavigate?: (path: string) => void;
  /** Callback pembuka modal login Google OAuth */
  onOpenAuthModal?: () => void;
  /** Callback opsional pembuka drawer profil */
  onOpenProfileDrawer?: () => void;
  /** Callback untuk logout pengguna */
  onLogout?: () => void;
  /** Menentukan apakah Footer ditampilkan di bagian bawah halaman */
  showFooter?: boolean;
}

/**
 * Komponen kerangka tata letak global aplikasi yang membungkus seluruh halaman dengan navigasi, pencarian, dan kontrol darurat.
 */
export function RootLayout({
  children,
  currentUser,
  activeTicketCount = 0,
  totalActiveCount,
  currentPath = '/',
  onNavigate = (path) => {
    window.location.pathname = path;
  },
  onOpenAuthModal = () => {},
  onOpenProfileDrawer,
  onLogout,
  showFooter = true,
}: RootLayoutProps): React.JSX.Element {
  // Menghitung jumlah badge notifikasi aktif (memprioritaskan totalActiveCount)
  const resolvedActiveCount = totalActiveCount ?? activeTicketCount;
  // State buka/tutup modal pencarian cepat (QuickSearchModal)
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  // State buka/tutup laci navigasi seluler (MobileNavDrawer)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  // Mengambil pengaturan publik terbaru (emergency controls, kontak publik, dan server_time)
  const { data: publicSettings } = usePublicSettingsQuery();
  // Hook mutasi untuk mematikan mode pemeliharaan langsung dari banner pratinjau admin
  const updateEmergencyMutation = useUpdateEmergencyControlsMutation();

  // Mengekstrak flag kontrol darurat, peran Super Admin, dan apakah rute berada pada mode pemutar sinema (/watch/)
  const emergency = publicSettings?.emergency_controls;
  const isSuperAdmin = currentUser?.role === 'super_admin';
  const isMaintenanceActive = Boolean(emergency?.is_maintenance_mode && !isSuperAdmin);
  const isAdminPreviewActive = Boolean(emergency?.is_maintenance_mode && isSuperAdmin);
  const alertBanner = emergency?.emergency_alert_banner;
  const isWatchMode = currentPath.startsWith('/watch/');

  /**
   * Memanggil mutasi untuk menonaktifkan mode pemeliharaan dan memulihkan akses publik secara langsung.
   */
  const handleDisableMaintenance = () => {
    if (!emergency) return;
    updateEmergencyMutation.mutate(
      {
        is_maintenance_mode: false,
        maintenance_message: emergency.maintenance_message,
        freeze_cinema_ticket_sales: emergency.freeze_cinema_ticket_sales,
        freeze_vod_rentals: emergency.freeze_vod_rentals,
        emergency_alert_banner: emergency.emergency_alert_banner,
      },
      {
        onSuccess: () => {
          toast.success(
            'Mode Pemeliharaan dinonaktifkan. Sistem kini terbuka untuk seluruh penonton!'
          );
        },
        onError: (err) => {
          toast.error(`Gagal menonaktifkan mode pemeliharaan: ${err.message}`);
        },
      }
    );
  };

  // Jika mode pemeliharaan aktif dan pengunjung BUKAN super_admin,
  // alihkan tampilan secara in-place ke layar sinema intermisi penuh (Zero-Scroll & Zero-Leak).
  if (isMaintenanceActive) {
    return (
      <CinemaMaintenanceScreen
        message={emergency?.maintenance_message}
        serverTime={publicSettings?.server_time}
        publicContact={publicSettings?.public_contact}
      />
    );
  }

  // Jika berada di mode pemutar film sinema (/watch/:slug),
  // sembunyikan Navbar & Footer untuk pengalaman nonton bioskop murni (Zero-Distraction Cinema Mode).
  if (isWatchMode) {
    return (
      <div className="h-screen w-screen overflow-hidden bg-black font-sans text-neutral-200">
        <main className="h-full w-full overflow-hidden bg-black">{children}</main>
      </div>
    );
  }

  return (
    // Kontainer utama aplikasi dengan tinggi minimal satu layar penuh
    <div className="flex min-h-screen flex-col bg-black font-sans text-neutral-200 selection:bg-[#0066FF] selection:text-white">
      {/* 1. Bilah Navigasi Global beserta Banner Pratinjau Admin & Pengumuman Darurat di bagian atas */}
      <Navbar
        currentUser={currentUser}
        activeTicketCount={resolvedActiveCount}
        totalActiveCount={resolvedActiveCount}
        currentPath={currentPath}
        onNavigate={onNavigate}
        onOpenSearch={() => setIsSearchOpen(true)}
        onOpenAuthModal={onOpenAuthModal}
        onOpenProfileDrawer={onOpenProfileDrawer}
        onLogout={onLogout}
        onToggleMobileMenu={() => setIsMobileMenuOpen(true)}
        topBanner={
          <>
            {isAdminPreviewActive && (
              <AdminMaintenancePreviewBanner
                onNavigateToAdmin={() => onNavigate('/admin/settings')}
                onDisableMaintenance={handleDisableMaintenance}
                isDisabling={updateEmergencyMutation.isPending}
              />
            )}
            <EmergencyAnnouncementBanner
              isActive={alertBanner?.is_active}
              message={alertBanner?.message}
              type={alertBanner?.type}
            />
          </>
        }
      />

      {/* 2. Laci Navigasi Slide-Over khusus Perangkat Mobile */}
      <MobileNavDrawer
        isOpen={isMobileMenuOpen}
        onClose={() => setIsMobileMenuOpen(false)}
        currentUser={currentUser}
        activeTicketCount={resolvedActiveCount}
        totalActiveCount={resolvedActiveCount}
        currentPath={currentPath}
        onNavigate={onNavigate}
        onOpenAuthModal={onOpenAuthModal}
        onOpenProfileDrawer={onOpenProfileDrawer}
        onLogout={onLogout}
      />

      {/* 3. Modal Pencarian Cepat (Command Palette) Lintas Film, Event, dan Venue */}
      <QuickSearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectResult={(type, slugOrId) => {
          if (type === 'movie') {
            onNavigate(`/film/${slugOrId}`);
          } else {
            onNavigate(`/event/${slugOrId}`);
          }
        }}
      />

      {/* 4. Kontainer Konten Utama Halaman dengan penyesuaian padding-top terhadap Navbar & Banner */}
      <main
        className={cn(
          'w-full flex-1',
          currentPath !== '/' &&
            !currentPath.startsWith('/film/') &&
            (isAdminPreviewActive || alertBanner?.is_active ? 'pt-24 sm:pt-28' : 'pt-16')
        )}
      >
        {children}
      </main>

      {/* 5. Footer Global (disembunyikan pada halaman /profile atau bila showFooter=false) */}
      {showFooter && currentPath !== '/profile' && <Footer onNavigate={onNavigate} />}
    </div>
  );
}
