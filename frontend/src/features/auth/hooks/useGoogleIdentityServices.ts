/**
 * Custom Hook Headless untuk Google Identity Services (GIS).
 * Mengelola inisialisasi SDK Google Sign-In, rendering tombol masuk resmi Google,
 * deteksi koneksi lambat (> 3 detik), serta state status verifikasi token.
 */

// Mengimpor hook React untuk manajemen efek samping, ref DOM/mutable, state, dan memoization callback
import { useEffect, useRef, useState, useCallback } from 'react';
// Mengimpor hook useAuth untuk memanggil fungsi verifikasi token Google ke backend
import { useAuth } from './useAuth';

// ---------------------------------------------------------------------------
// Global type augmentation untuk Google Identity Services SDK
// ---------------------------------------------------------------------------
// Memperluas tipe global Window agar TypeScript mengenali objek window.google dari skrip eksternal GIS
declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: GisInitializeConfig) => void;
          renderButton: (parent: HTMLElement, options: GisButtonOptions) => void;
          prompt: () => void;
          cancel: () => void;
          disableAutoSelect: () => void;
        };
      };
    };
  }
}

// Mendefinisikan tipe konfigurasi inisialisasi SDK Google Identity Services
interface GisInitializeConfig {
  client_id: string;
  callback: (response: { credential?: string }) => void;
  auto_select?: boolean;
  use_fedcm_for_prompt?: boolean;
  itp_support?: boolean;
}

// Mendefinisikan tipe opsi tampilan tombol resmi Google Sign-In
interface GisButtonOptions {
  type?: 'standard' | 'icon';
  theme?: 'outline' | 'filled_blue' | 'filled_black';
  size?: 'large' | 'medium' | 'small';
  text?: 'signin_with' | 'signup_with' | 'continue_with';
  shape?: 'rectangular' | 'pill' | 'circle' | 'square';
  logo_alignment?: 'left' | 'center';
  width?: string | number;
}

// Mengekspor tipe status tahapan proses autentikasi Google pada modal
export type AuthStatus = 'idle' | 'verifying' | 'success' | 'error';

// Mendefinisikan tipe parameter input untuk hook useGoogleIdentityServices
interface UseGoogleIdentityServicesOptions {
  isOpen: boolean;
  onSuccess?: () => void;
}

// Mengekspor kontrak tipe nilai kembalian hook useGoogleIdentityServices
export interface UseGoogleIdentityServicesReturn {
  googleBtnContainerRef: React.RefObject<HTMLDivElement>;
  isGisLoaded: boolean;
  isClientIdConfigured: boolean;
  authStatus: AuthStatus;
  isSlowConnection: boolean;
  authErrorMessage: string | null;
  resetAuthState: () => void;
}

// Flag tingkat modul untuk memastikan google.accounts.id.initialize hanya dipanggil sekali
let gisInitialized = false;

// Mengekspor custom hook headless pengelola alur autentikasi Google Identity Services
export function useGoogleIdentityServices({
  isOpen,
  onSuccess,
}: UseGoogleIdentityServicesOptions): UseGoogleIdentityServicesReturn {
  // Mengambil aksi loginWithGoogleToken dari AuthContext
  const { loginWithGoogleToken } = useAuth();
  // Ref elemen kontainer DOM tempat tombol Google Sign-In akan dirender oleh SDK
  const googleBtnContainerRef = useRef<HTMLDivElement>(null);
  // Mengambil Google Client ID dari environment variable Vite
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID as string | undefined;
  // Ref guard untuk mencegah eksekusi render tombol secara bersamaan
  const isRenderingRef = useRef<boolean>(false);

  // State status tahapan verifikasi login Google
  const [authStatus, setAuthStatus] = useState<AuthStatus>('idle');
  // State penanda apabila proses verifikasi memakan waktu lebih dari 3 detik
  const [isSlowConnection, setIsSlowConnection] = useState<boolean>(false);
  // State penyimpan pesan error autentikasi untuk ditampilkan di dalam modal
  const [authErrorMessage, setAuthErrorMessage] = useState<string | null>(null);

  // Ref penyimpan timer pendeteksi koneksi lambat agar mudah dibersihkan
  const slowTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Helper untuk membersihkan timer koneksi lambat yang sedang berjalan
  const clearSlowTimer = useCallback(() => {
    if (slowTimerRef.current) {
      clearTimeout(slowTimerRef.current);
      slowTimerRef.current = null;
    }
  }, []);

  // Handler untuk mengembalikan seluruh state autentikasi ke kondisi awal (idle)
  const resetAuthState = useCallback(() => {
    clearSlowTimer();
    setAuthStatus('idle');
    setIsSlowConnection(false);
    setAuthErrorMessage(null);
  }, [clearSlowTimer]);

  // Ref pattern: callback selalu up-to-date tanpa memicu re-initialize GIS.
  // Penting: GIS initialize() hanya boleh dipanggil sekali, tapi callback-nya
  // harus selalu menggunakan versi terbaru dari loginWithGoogleToken & onSuccess.
  const loginRef = useRef(loginWithGoogleToken);
  const onSuccessRef = useRef(onSuccess);

  // Menyinkronkan ref callback setiap kali referensi fungsi login atau onSuccess berubah
  useEffect(() => {
    loginRef.current = loginWithGoogleToken;
    onSuccessRef.current = onSuccess;
  }, [loginWithGoogleToken, onSuccess]);

  // Inisialisasi & render GIS button saat modal dibuka dalam kondisi idle
  useEffect(() => {
    if (!isOpen || authStatus !== 'idle') return;

    const gisApi = typeof window !== 'undefined' ? window.google?.accounts?.id : undefined;
    const container = googleBtnContainerRef.current;

    if (!gisApi || !googleClientId || !container) return;

    // Guard: cegah render concurrent (misal saat rapid open/close)
    if (isRenderingRef.current) return;

    try {
      isRenderingRef.current = true;

      // Initialize GIS SATU KALI per siklus hidup aplikasi
      if (!gisInitialized) {
        gisApi.initialize({
          client_id: googleClientId,

          // FedCM: browser native credential picker — menggantikan popup flow.
          // Chrome 108+ akan menggunakan FedCM; browser lain graceful fallback.
          use_fedcm_for_prompt: true,

          // Nonaktifkan auto-select agar tidak ada prompt tersembunyi
          auto_select: false,

          // Callback saat pengguna selesai memilih akun Google dan SDK mengembalikan ID token
          callback: async (response) => {
            if (!response.credential) return;

            try {
              setAuthStatus('verifying');
              setAuthErrorMessage(null);
              setIsSlowConnection(false);

              // Aktifkan timer koneksi lambat (> 3 detik) untuk memberi tahu pengguna
              clearSlowTimer();
              slowTimerRef.current = setTimeout(() => {
                setIsSlowConnection(true);
              }, 3000);

              // Eksekusi login dengan Google token + trigger hook onVerified untuk visual feedback
              await loginRef.current(response.credential, async () => {
                clearSlowTimer();
                setIsSlowConnection(false);
                setAuthStatus('success');

                // Beri jeda 500ms agar pengguna melihat transisi sukses ("Berhasil Masuk!")
                await new Promise((resolve) => setTimeout(resolve, 500));
              });

              resetAuthState();
              onSuccessRef.current?.();
            } catch (err: unknown) {
              clearSlowTimer();
              setIsSlowConnection(false);
              setAuthStatus('error');
              const message =
                err instanceof Error
                  ? err.message
                  : 'Proses masuk dengan Google tidak dapat diselesaikan. Silakan coba kembali.';
              setAuthErrorMessage(message);
            }
          },
        });
        gisInitialized = true;
      }

      // Render button HANYA jika container benar-benar kosong.
      // Cek ini mencegah double-render dari React StrictMode atau
      // re-open modal yang cepat.
      if (container.childElementCount === 0) {
        gisApi.renderButton(container, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: 320,
        });
      }
    } catch (err) {
      console.warn('[GIS] Gagal memuat Google Sign-In button:', err);
    } finally {
      isRenderingRef.current = false;
    }
  }, [isOpen, authStatus, googleClientId, clearSlowTimer, resetAuthState]);

  // Bersihkan GIS state & timer saat modal ditutup atau unmount
  useEffect(() => {
    if (!isOpen) {
      window.google?.accounts?.id?.cancel?.();
      return;
    }

    return () => {
      clearSlowTimer();
      window.google?.accounts?.id?.cancel?.();
    };
  }, [isOpen, clearSlowTimer]);

  // Menentukan apakah script SDK Google Identity Services sudah termuat di window
  const isGisLoaded = typeof window !== 'undefined' && Boolean(window.google?.accounts?.id);
  // Menentukan apakah environment variable Google Client ID sudah dikonfigurasi
  const isClientIdConfigured = Boolean(googleClientId);

  return {
    googleBtnContainerRef,
    isGisLoaded,
    isClientIdConfigured,
    authStatus,
    isSlowConnection,
    authErrorMessage,
    resetAuthState,
  };
}
