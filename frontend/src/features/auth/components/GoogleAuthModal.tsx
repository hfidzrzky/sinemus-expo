/**
 * Komponen Modal Autentikasi Google (GoogleAuthModal).
 * Menampilkan dialog login berbasis Google Identity Services (GIS) dengan empat status visual:
 * idle (tombol Google), verifying (loading + peringatan koneksi lambat), success, dan error.
 */

// Mengimpor React untuk deklarasi komponen dialog
import React from 'react';
// Mengimpor ikon UI dari lucide-react untuk tombol tutup, indikator loading, sukses, error, dan muat ulang
import { X, Loader2, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
// Mengimpor hook headless GIS dan hook pendeteksi tombol Escape
import { useGoogleIdentityServices, useEscapeKey } from '../hooks';
// Mengimpor hook useAuth untuk membaca konteks pesan modal login dari AuthContext
import { useAuth } from '../hooks/useAuth';
// Mengimpor tipe informasi kontekstual modal autentikasi
import type { AuthModalContextInfo } from '../types';

// Mendefinisikan tipe props untuk komponen GoogleAuthModal
interface GoogleAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  contextInfo?: AuthModalContextInfo | null;
}

// Mengekspor komponen modal login Google yang terintegrasi dengan Google Identity Services
export function GoogleAuthModal({
  isOpen,
  onClose,
  contextInfo,
}: GoogleAuthModalProps): React.JSX.Element | null {
  // Mengambil konteks pesan login global apabila props contextInfo tidak diberikan langsung
  const { authModalContext } = useAuth();
  // Menentukan konteks judul/deskripsi aktif yang akan ditampilkan pada modal
  const activeContext = contextInfo || authModalContext;

  // Mengakses state dan ref tombol Google Sign-In dari hook headless GIS
  const {
    googleBtnContainerRef,
    isGisLoaded,
    isClientIdConfigured,
    authStatus,
    isSlowConnection,
    authErrorMessage,
    resetAuthState,
  } = useGoogleIdentityServices({
    isOpen,
    onSuccess: onClose,
  });

  // Handler penutupan modal dengan mereset state auth terlebih dahulu kecuali saat sedang verifikasi
  const handleClose = () => {
    if (authStatus !== 'verifying') {
      resetAuthState();
      onClose();
    }
  };

  // Guard: Cegah tombol ESC menutup dialog saat proses verifikasi sedang aktif
  useEscapeKey(isOpen && authStatus !== 'verifying', handleClose);

  // Tidak merender elemen apa pun jika modal dalam keadaan tertutup
  if (!isOpen) return null;

  // Handler klik area backdrop untuk menutup modal hanya jika klik berasal dari luar kartu dialog
  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Hanya tutup jika klik murni pada backdrop dan bukan sedang proses verifikasi
    if (e.target === e.currentTarget && authStatus !== 'verifying') {
      handleClose();
    }
  };

  return (
    <div
      onClick={handleBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm transition-opacity"
    >
      {/* Kartu dialog utama modal autentikasi Google */}
      <div
        className="relative flex w-full max-w-[360px] flex-col items-center rounded-2xl border border-neutral-800 bg-neutral-950 p-6 shadow-2xl transition-all sm:p-7"
        role="dialog"
        aria-modal="true"
        aria-label="Masuk ke Sinemus"
      >
        {/* Tombol tutup modal di pojok kanan atas — dinonaktifkan selama verifikasi token */}
        {/* Close Button — Terkunci saat sedang verifikasi token untuk mencegah state desync */}
        <button
          type="button"
          onClick={handleClose}
          disabled={authStatus === 'verifying'}
          className="absolute right-4 top-4 rounded-xl p-2 text-neutral-400 transition-colors hover:bg-neutral-900 hover:text-white disabled:pointer-events-none disabled:opacity-20"
          aria-label="Tutup Dialog"
        >
          <X className="h-5 w-5" />
        </button>

        {/* ------------------------------------------------------------------ */}
        {/* STATE 1: VERIFYING (Indikator Loading Reaktif & Anti-Stuck)         */}
        {/* ------------------------------------------------------------------ */}
        {authStatus === 'verifying' && (
          <div className="flex w-full flex-col items-center py-3 text-center">
            {/* Brand Squircle with Clean Border */}
            <div className="relative mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-sinemus-blue/30 bg-sinemus-blue/10 shadow-vercel-card">
              <img
                src="/sinemus-logo.png"
                alt="Sinemus Logo"
                className="h-8 w-8 animate-pulse object-contain"
              />
              <div className="absolute inset-0 animate-spin rounded-2xl border-2 border-transparent border-t-[#0066FF]" />
            </div>

            <h2 className="text-xl font-bold tracking-tight text-white">
              Memverifikasi Akun Google...
            </h2>
            <p className="mt-2 max-w-[280px] text-xs leading-relaxed text-neutral-400">
              Mohon tunggu sejenak, kami sedang menyiapkan sesi akun Anda.
            </p>

            <div className="mt-5 flex items-center gap-2 rounded-full border border-neutral-800 bg-neutral-900/80 px-3.5 py-1.5 text-xs text-neutral-300">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0066FF]" />
              <span>Menghubungkan ke server Sinemus...</span>
            </div>

            {/* Slow Network Warning (> 3 Detik) */}
            {isSlowConnection && (
              <div className="animate-in fade-in slide-in-from-bottom-2 mt-5 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-left text-xs text-amber-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                <span>
                  Koneksi jaringan sedang lambat. Mohon tetap menunggu dan jangan menutup jendela
                  ini.
                </span>
              </div>
            )}
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* STATE 2: SUCCESS (Micro-feedback Konfirmasi Visual Sebelum Tutup)   */}
        {/* ------------------------------------------------------------------ */}
        {authStatus === 'success' && (
          <div className="animate-in zoom-in-95 flex w-full flex-col items-center py-4 text-center duration-200">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-vercel-card">
              <CheckCircle2 className="animate-in zoom-in-50 h-8 w-8 duration-300" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">Berhasil Masuk!</h2>
            <p className="mt-1.5 text-xs text-neutral-400">
              Sesi akun Anda telah siap. Mengalihkan...
            </p>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* STATE 3: ERROR (In-Modal Recovery & Friendly Fallback)             */}
        {/* ------------------------------------------------------------------ */}
        {authStatus === 'error' && (
          <div className="animate-in fade-in flex w-full flex-col items-center py-2 text-center duration-200">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-400 shadow-vercel-card">
              <AlertCircle className="h-7 w-7" />
            </div>
            <h2 className="text-xl font-bold tracking-tight text-white">Gagal Masuk</h2>
            <p className="mt-1.5 max-w-[280px] text-xs leading-relaxed text-neutral-400">
              {authErrorMessage ||
                'Terjadi kendala saat memproses akun Google Anda. Silakan coba kembali.'}
            </p>

            {/* Tombol aksi untuk mencoba login ulang atau menutup modal error */}
            <div className="mt-6 flex w-full flex-col gap-2.5">
              {/* Tombol muat ulang state auth kembali ke tampilan tombol Google */}
              <button
                type="button"
                onClick={resetAuthState}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#0066FF] py-2.5 text-xs font-bold text-white shadow-md transition-all hover:bg-[#0052D4]"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                <span>Coba Masuk Lagi</span>
              </button>
              {/* Tombol menutup dialog autentikasi */}
              <button
                type="button"
                onClick={handleClose}
                className="w-full rounded-xl border border-neutral-800 bg-neutral-900 py-2.5 text-xs font-semibold text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
              >
                Tutup
              </button>
            </div>
          </div>
        )}

        {/* ------------------------------------------------------------------ */}
        {/* STATE 4: IDLE (Clean Minimalist Google Sign-In — Zero Slop)       */}
        {/* ------------------------------------------------------------------ */}
        {authStatus === 'idle' && (
          <>
            {/* Logo Sinemus */}
            {/* Logo */}
            <div className="mb-3 mt-1 flex h-10 w-10 items-center justify-center">
              <img src="/sinemus-logo.png" alt="Sinemus Logo" className="h-8 w-8 object-contain" />
            </div>

            {/* Judul dan deskripsi kontekstual modal login */}
            {/* Heading & Subtitle — Simple, Direct, No Badges */}
            <div className="mb-6 space-y-1 text-center">
              <h2 className="text-lg font-bold tracking-tight text-white">
                {activeContext?.title || 'Masuk ke Sinemus'}
              </h2>
              <p className="max-w-[280px] text-xs leading-relaxed text-neutral-400">
                {activeContext?.description || 'Gunakan akun Google Anda untuk melanjutkan.'}
              </p>
            </div>

            {/* Area kontainer tombol Google Sign-In serta fallback status konfigurasi/loading SDK */}
            {/* Google Bar Area */}
            <div className="w-full">
              {/* Container rendered by GIS SDK if configured */}
              <div ref={googleBtnContainerRef} className="flex min-h-[44px] justify-center" />

              {/* Peringatan fail-closed jika VITE_GOOGLE_CLIENT_ID belum dikonfigurasi */}
              {/* Safe Fail-Closed State if GIS SDK / Client ID is not ready */}
              {!isClientIdConfigured && (
                <div className="w-full rounded-xl border border-amber-500/20 bg-amber-500/10 p-3 text-center text-xs text-amber-300">
                  Konfigurasi Google Client ID belum disetel pada aplikasi.
                </div>
              )}

              {/* Indikator loading saat skrip GIS SDK masih dimuat */}
              {isClientIdConfigured && !isGisLoaded && (
                <div className="flex w-full flex-col items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 p-3 text-center text-xs text-neutral-400">
                  <Loader2 className="h-4 w-4 animate-spin text-neutral-500" />
                  <span>Memuat layanan Google Sign-In...</span>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
