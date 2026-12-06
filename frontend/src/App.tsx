/**
 * Komponen Root Aplikasi (`App.tsx`)
 * Mengelola routing sisi klien (customer & admin), sinkronisasi histori browser,
 * penyedia smooth-scroll Lenis, layout utama, serta modal/drawer autentikasi global.
 */

// Hook inti React untuk mengelola state rute dan efek samping listener browser
import React, { useState, useEffect } from 'react';
// Layout utama area pelanggan untuk membungkus navigasi, konten, dan footer
import { RootLayout } from '@/components/layout';
// Komponen penangkap error rendering agar kegagalan satu halaman tidak merusak seluruh aplikasi
import { ErrorBoundary } from '@/components/common';
// Seluruh komponen halaman untuk area publik/pelanggan dan panel administrasi
import {
  HomePage,
  EventsCataloguePage,
  MoviesCataloguePage,
  EventDetailPage,
  MovieDetailPage,
  WatchPage,
  ProfilePage,
  MyTicketsPage,
  NotFoundPage,
  AdminDashboardPage,
  AdminEventsPage,
  AdminEventEditorPage,
  AdminMoviesPage,
  AdminMovieEditorPage,
  AdminMovieAccessPage,
  AdminOrdersPage,
  AdminVouchersPage,
  AdminVoucherEditorPage,
  AdminBannersPage,
  AdminBannerEditorPage,
  AdminUsersPage,
  AdminSettingsPage,
  AdminScannerPage,
} from '@/pages';
// Hook serta komponen modal/drawer autentikasi dan profil pengguna
import { useAuth, GoogleAuthModal, PhoneCompletionModal, UserProfileDrawer } from '@/features/auth';
// Hook untuk menghitung jumlah tiket dan film aktif milik pengguna yang sedang login
import { useTicketsAndFilmsCount } from '@/features/tickets';
// Layout dan penjaga akses rute khusus role super_admin
import { AdminLayout, AdminRouteGuard } from '@/features/admin';
// Utilitas penyimpanan token autentikasi untuk validasi tampilan modal login
import { tokenStorage } from '@/lib/token-storage';
// Provider global smooth scrolling menggunakan Lenis
import { LenisProvider } from '@/providers/lenis-provider';
// Hook kontrol scroll Lenis untuk reset posisi scroll saat perpindahan halaman
import { useLenis } from '@/hooks';

/**
 * Komponen utama aplikasi yang memantau perubahan URL browser (popstate)
 * dan membungkus seluruh pohon rute di dalam `LenisProvider`.
 */
export default function App(): React.JSX.Element {
  // State path rute aktif yang diinisialisasi dari `window.location.pathname`
  const [currentPath, setCurrentPath] = useState(() => {
    return typeof window !== 'undefined' ? window.location.pathname || '/' : '/';
  });

  // Listener event `popstate` untuk menyinkronkan state rute saat tombol back/forward browser ditekan
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname || '/');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  return (
    // Pembungkus smooth-scroll global yang memantau rute aktif
    <LenisProvider currentPath={currentPath}>
      {/* Komponen perutean utama untuk halaman admin dan pelanggan */}
      <AppRoutes currentPath={currentPath} setCurrentPath={setCurrentPath} />
    </LenisProvider>
  );
}

/**
 * Properti untuk komponen internal `AppRoutes`.
 */
interface AppRoutesProps {
  /** Path URL yang sedang aktif saat ini */
  currentPath: string;
  /** Setter state React untuk memperbarui path aktif */
  setCurrentPath: React.Dispatch<React.SetStateAction<string>>;
}

/**
 * Komponen pengatur percabangan rute untuk panel admin (`/admin/*`) dan situs pelanggan.
 */
function AppRoutes({ currentPath, setCurrentPath }: AppRoutesProps): React.JSX.Element {
  // Ambil helper `scrollToTop` untuk menggulir halaman ke atas saat berpindah rute
  const { scrollToTop } = useLenis();
  // Ambil seluruh state autentikasi, profil, serta kontrol buka/tutup modal & drawer global
  const {
    currentUser,
    isAuthenticated,
    isAuthModalOpen,
    isPhoneCompletionModalOpen,
    isProfileDrawerOpen,
    openAuthModal,
    closeAuthModal,
    closePhoneCompletionModal,
    openProfileDrawer,
    closeProfileDrawer,
    logout,
  } = useAuth();

  // Dynamic active tickets & films count for logged-in user
  const { totalActiveCount } = useTicketsAndFilmsCount(isAuthenticated);
  // Alias jumlah tiket/akses aktif untuk diteruskan ke navigasi header
  const activeTicketCount = totalActiveCount;

  /**
   * Handler navigasi SPA: memperbarui histori URL browser, mengubah state rute,
   * dan mengembalikan posisi scroll ke paling atas secara halus.
   */
  const handleNavigate = (path: string) => {
    if (typeof window !== 'undefined' && window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    setCurrentPath(path);
    scrollToTop(false);
  };

  // ---------------------------------------------------------------------------
  // Admin Route Handler
  // ---------------------------------------------------------------------------
  if (currentPath.startsWith('/admin')) {
    /**
     * Memetakan path `/admin/*` ke halaman dashboard, manajemen konten, pesanan, atau scanner.
     */
    const renderAdminContent = () => {
      if (currentPath === '/admin' || currentPath === '/admin/dashboard') {
        return <AdminDashboardPage onNavigate={handleNavigate} />;
      }
      if (currentPath === '/admin/events/new') {
        return <AdminEventEditorPage onNavigate={handleNavigate} />;
      }
      if (currentPath.startsWith('/admin/events/') && currentPath.endsWith('/edit')) {
        const parts = currentPath.split('/');
        const eventId = Number(parts[3]);
        return <AdminEventEditorPage eventId={eventId} onNavigate={handleNavigate} />;
      }
      if (currentPath === '/admin/events' || currentPath.startsWith('/admin/events/')) {
        return <AdminEventsPage onNavigate={handleNavigate} />;
      }
      if (currentPath === '/admin/movies/new') {
        return <AdminMovieEditorPage onNavigate={handleNavigate} />;
      }
      if (currentPath.startsWith('/admin/movies/') && currentPath.endsWith('/edit')) {
        const parts = currentPath.split('/');
        const movieId = Number(parts[3]);
        return <AdminMovieEditorPage movieId={movieId} onNavigate={handleNavigate} />;
      }
      if (currentPath === '/admin/movies' || currentPath.startsWith('/admin/movies/')) {
        return <AdminMoviesPage onNavigate={handleNavigate} />;
      }
      if (currentPath === '/admin/movie-access') {
        return <AdminMovieAccessPage onNavigate={handleNavigate} />;
      }
      if (currentPath === '/admin/orders') {
        return <AdminOrdersPage onNavigate={handleNavigate} />;
      }
      if (currentPath === '/admin/vouchers/new') {
        return <AdminVoucherEditorPage onNavigate={handleNavigate} />;
      }
      if (currentPath.startsWith('/admin/vouchers/') && currentPath.endsWith('/edit')) {
        const parts = currentPath.split('/');
        const voucherId = Number(parts[3]);
        return <AdminVoucherEditorPage voucherId={voucherId} onNavigate={handleNavigate} />;
      }
      if (currentPath === '/admin/vouchers') {
        return <AdminVouchersPage onNavigate={handleNavigate} />;
      }
      if (currentPath === '/admin/banners/new') {
        return <AdminBannerEditorPage onNavigate={handleNavigate} />;
      }
      if (currentPath.startsWith('/admin/banners/') && currentPath.endsWith('/edit')) {
        const parts = currentPath.split('/');
        const bannerId = Number(parts[3]);
        return <AdminBannerEditorPage bannerId={bannerId} onNavigate={handleNavigate} />;
      }
      if (currentPath === '/admin/banners') {
        return <AdminBannersPage onNavigate={handleNavigate} />;
      }
      if (currentPath === '/admin/users') {
        return <AdminUsersPage onNavigate={handleNavigate} />;
      }
      if (currentPath === '/admin/settings') {
        return <AdminSettingsPage onNavigate={handleNavigate} />;
      }
      if (currentPath === '/admin/scanner') {
        return <AdminScannerPage onNavigate={handleNavigate} />;
      }

      return <NotFoundPage scope="admin" currentPath={currentPath} onNavigate={handleNavigate} />;
    };

    return (
      <>
        {/* Pelindung rute admin yang memverifikasi sesi dan role super_admin */}
        <AdminRouteGuard
          currentPath={currentPath}
          onNavigate={handleNavigate}
          onOpenAuthModal={openAuthModal}
          onLogout={logout}
        >
          {/* Kerangka sidebar dan header khusus panel admin */}
          <AdminLayout
            currentPath={currentPath}
            onNavigate={handleNavigate}
            currentUser={currentUser}
            onLogout={logout}
          >
            {/* Penangkap error per halaman admin dengan tombol pemulihan ke dashboard */}
            <ErrorBoundary
              key={currentPath}
              fallbackTitle="Gagal Menampilkan Halaman Admin Ini"
              onReset={() => handleNavigate('/admin/dashboard')}
            >
              {renderAdminContent()}
            </ErrorBoundary>
          </AdminLayout>
        </AdminRouteGuard>

        {/* Global Modals for Admin Scope */}
        {/* Modal login Google saat sesi admin belum terautentikasi */}
        <GoogleAuthModal
          isOpen={isAuthModalOpen && !isAuthenticated && !tokenStorage.hasToken()}
          onClose={closeAuthModal}
        />
        {/* Modal pengisian nomor WhatsApp wajib jika profil pengguna belum lengkap */}
        <PhoneCompletionModal
          isOpen={isPhoneCompletionModalOpen}
          onClose={closePhoneCompletionModal}
        />
      </>
    );
  }

  // ---------------------------------------------------------------------------
  // Customer Website Route Handler
  // ---------------------------------------------------------------------------
  /**
   * Memetakan path situs publik/pelanggan ke halaman katalog, detail, pemutar VoD, atau profil.
   */
  const renderCustomerRoute = () => {
    if (currentPath === '/') {
      return <HomePage onNavigate={handleNavigate} />;
    }

    if (currentPath === '/profile') {
      return <ProfilePage onNavigate={handleNavigate} />;
    }

    if (currentPath === '/tickets') {
      return <MyTicketsPage onNavigate={handleNavigate} />;
    }

    if (currentPath === '/events') {
      return <EventsCataloguePage onNavigate={handleNavigate} />;
    }

    if (currentPath === '/movies' || currentPath === '/film') {
      return <MoviesCataloguePage onNavigate={handleNavigate} />;
    }

    if (currentPath.startsWith('/event/')) {
      const slug = currentPath.replace('/event/', '').split('?')[0];
      return <EventDetailPage slug={slug} onNavigate={handleNavigate} />;
    }

    if (currentPath.startsWith('/events/')) {
      const slug = currentPath.replace('/events/', '').split('?')[0];
      return <EventDetailPage slug={slug} onNavigate={handleNavigate} />;
    }

    if (
      currentPath.startsWith('/film/') ||
      currentPath.startsWith('/movie/') ||
      currentPath.startsWith('/movies/')
    ) {
      const slug = currentPath.replace(/^\/(film|movies?)\//, '').split('?')[0];
      return <MovieDetailPage slug={slug} onNavigate={handleNavigate} />;
    }

    if (currentPath.startsWith('/watch/')) {
      const slug = currentPath.replace('/watch/', '').split('?')[0];
      return <WatchPage slug={slug} onNavigate={handleNavigate} />;
    }

    // 404 Route for Unregistered Pages
    return <NotFoundPage scope="customer" currentPath={currentPath} onNavigate={handleNavigate} />;
  };

  return (
    // Kerangka layout utama pelanggan (navbar, area konten utama, dan footer)
    <RootLayout
      currentUser={currentUser}
      activeTicketCount={activeTicketCount}
      totalActiveCount={totalActiveCount}
      currentPath={currentPath}
      onNavigate={handleNavigate}
      onOpenAuthModal={openAuthModal}
      onOpenProfileDrawer={openProfileDrawer}
      onLogout={logout}
    >
      {/* Main Customer Content */}
      {renderCustomerRoute()}

      {/* Global Modals & Drawers */}
      {/* Modal autentikasi Google OAuth untuk pengguna yang belum masuk */}
      <GoogleAuthModal
        isOpen={isAuthModalOpen && !isAuthenticated && !tokenStorage.hasToken()}
        onClose={closeAuthModal}
      />
      {/* Modal pelengkapan nomor WhatsApp permanen setelah login perdana */}
      <PhoneCompletionModal
        isOpen={isPhoneCompletionModalOpen}
        onClose={closePhoneCompletionModal}
      />
      {/* Drawer profil ringkas pengguna yang dapat dibuka dari navbar */}
      <UserProfileDrawer isOpen={isProfileDrawerOpen} onClose={closeProfileDrawer} />
    </RootLayout>
  );
}
