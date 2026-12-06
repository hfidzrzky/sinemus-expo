/**
 * Provider Smooth Scroll Lenis Global (`lenis-provider.tsx`)
 * Menginisialisasi instance Lenis yang tersinkronisasi dengan GSAP ScrollTrigger ticker,
 * otomatis menjeda scroll saat memutar video (`/watch/*`) atau ketika body terkunci oleh modal,
 * serta menghormati preferensi aksesibilitas `prefers-reduced-motion`.
 */

// Hook inti React untuk lifecycle, referensi instance, memoization fungsi, dan memoization nilai context
import React, { useEffect, useRef, useCallback, useMemo } from 'react';
// Pustaka Lenis untuk smooth wheel scrolling
import Lenis from 'lenis';
// Utilitas integrasi GSAP, parameter motion standar, dan helper deteksi reduced-motion
import {
  ensureGsapPlugins,
  gsap,
  ScrollTrigger,
  MOTION_DEFAULTS,
  REDUCED_MOTION_QUERY,
  prefersReducedMotion,
} from '@/lib/motion';
// Objek Context Lenis dan interface nilai konteksnya
import { LenisContext, type LenisContextValue } from './lenis-context';

/**
 * Properti untuk komponen `LenisProvider`.
 */
export interface LenisProviderProps {
  /** Pohon komponen anak yang berada di bawah kendali smooth scroll */
  children: React.ReactNode;
  /** Path rute aktif untuk mendeteksi halaman pemutar video `/watch/*` */
  currentPath: string;
}

/**
 * Provides global Lenis smooth scrolling synchronized with GSAP ScrollTrigger,
 * automatically pausing on full-screen video playback (/watch/*), open modals,
 * and tearing down cleanly when prefers-reduced-motion is active.
 * Menyediakan layanan smooth scrolling global yang sinkron dengan GSAP ScrollTrigger.
 */
export function LenisProvider({ children, currentPath }: LenisProviderProps): React.JSX.Element {
  // Referensi ke instance aktif Lenis agar dapat diakses oleh handler tanpa re-render
  const lenisRef = useRef<Lenis | null>(null);
  // Referensi path terkini agar callback MutationObserver selalu membaca rute terbaru
  const currentPathRef = useRef(currentPath);
  // Penanda apakah pengguna sedang berada di halaman pemutar video layar penuh
  const isWatchRoute = currentPath.startsWith('/watch/');

  // Perbarui ref path setiap kali rute berubah
  useEffect(() => {
    currentPathRef.current = currentPath;
  }, [currentPath]);

  // Inisialisasi siklus hidup Lenis, sinkronisasi GSAP ticker, MutationObserver body lock, dan listener reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') {
      return;
    }

    ensureGsapPlugins();

    const reducedMotionMql = window.matchMedia(REDUCED_MOTION_QUERY);
    let lenisInstance: Lenis | null = null;
    let observer: MutationObserver | null = null;
    let updateTicker: ((time: number) => void) | null = null;
    let handleLenisScroll: (() => void) | null = null;

    /** Membersihkan observer, listener scroll, GSAP ticker, dan menghancurkan instance Lenis */
    const teardownLenis = () => {
      observer?.disconnect();
      observer = null;
      if (lenisInstance && handleLenisScroll) {
        lenisInstance.off('scroll', handleLenisScroll);
      }
      if (updateTicker) {
        gsap.ticker.remove(updateTicker);
      }
      lenisInstance?.destroy();
      lenisInstance = null;
      lenisRef.current = null;
      handleLenisScroll = null;
      updateTicker = null;
    };

    /** Membuat instance Lenis baru dan menghubungkannya ke ScrollTrigger serta pengamat `body.style.overflow` */
    const initLenis = () => {
      if (lenisInstance || reducedMotionMql.matches) {
        return;
      }

      const lenis = new Lenis({
        lerp: MOTION_DEFAULTS.lenisLerp,
        smoothWheel: true,
        wheelMultiplier: MOTION_DEFAULTS.lenisWheelMultiplier,
        autoRaf: false,
        prevent: (node: HTMLElement) => Boolean(node.closest('[data-lenis-prevent]')),
      });

      lenisInstance = lenis;
      lenisRef.current = lenis;

      // Perbarui posisi trigger ScrollTrigger setiap kali Lenis menggulir
      handleLenisScroll = () => {
        ScrollTrigger.update();
      };
      lenis.on('scroll', handleLenisScroll);

      // Sinkronkan frame animation loop Lenis dengan ticker GSAP
      updateTicker = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(updateTicker);
      gsap.ticker.lagSmoothing(0);

      /** Hentikan Lenis jika body sedang dikunci modal atau berada di rute `/watch/` */
      const syncBodyOverflowLock = () => {
        const isBodyLocked = document.body.style.overflow === 'hidden';
        if (isBodyLocked || currentPathRef.current.startsWith('/watch/')) {
          lenis.stop();
        } else {
          lenis.start();
        }
      };

      // Amati perubahan atribut `style` pada `document.body` untuk mendeteksi penguncian scroll modal
      observer = new MutationObserver(syncBodyOverflowLock);
      observer.observe(document.body, {
        attributes: true,
        attributeFilter: ['style'],
      });

      syncBodyOverflowLock();
    };

    if (!reducedMotionMql.matches) {
      initLenis();
    }

    /** Handler dinamis saat pengguna mengubah pengaturan `prefers-reduced-motion` di OS/browser */
    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        teardownLenis();
      } else {
        initLenis();
      }
    };
    reducedMotionMql.addEventListener('change', handleMotionPreferenceChange);

    return () => {
      reducedMotionMql.removeEventListener('change', handleMotionPreferenceChange);
      teardownLenis();
    };
  }, []);

  // Sinkronkan status aktif/henti Lenis dan segarkan `ScrollTrigger` setiap kali rute berubah
  useEffect(() => {
    const lenis = lenisRef.current;
    if (lenis) {
      if (isWatchRoute || document.body.style.overflow === 'hidden') {
        lenis.stop();
      } else {
        lenis.start();
      }
    }

    const refreshId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(refreshId);
    };
  }, [currentPath, isWatchRoute]);

  /** Menggulir viewport kembali ke puncak halaman melalui Lenis atau fallback native `window.scrollTo` */
  const scrollToTop = useCallback((immediate = false) => {
    const shouldBeImmediate = immediate || prefersReducedMotion();
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, shouldBeImmediate ? { immediate: true } : undefined);
      return;
    }
    window.scrollTo({ top: 0, behavior: shouldBeImmediate ? 'auto' : 'smooth' });
  }, []);

  /** Menggulir viewport menuju target angka, selector CSS, atau elemen DOM dengan opsi offset & immediate */
  const scrollTo = useCallback(
    (target: string | number | HTMLElement, options?: { offset?: number; immediate?: boolean }) => {
      const shouldBeImmediate = Boolean(options?.immediate) || prefersReducedMotion();
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, { ...options, immediate: shouldBeImmediate });
        return;
      }
      if (typeof target === 'number') {
        window.scrollTo({ top: target, behavior: shouldBeImmediate ? 'auto' : 'smooth' });
      } else if (typeof target === 'string') {
        const el = document.querySelector(target);
        el?.scrollIntoView({ behavior: shouldBeImmediate ? 'auto' : 'smooth' });
      } else {
        target.scrollIntoView({ behavior: shouldBeImmediate ? 'auto' : 'smooth' });
      }
    },
    []
  );

  /** Menghentikan sementara pemrosesan scroll Lenis */
  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  /** Mengaktifkan kembali pemrosesan scroll Lenis */
  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  // Memoized objek nilai context untuk mencegah re-render consumer yang tidak perlu
  const value = useMemo<LenisContextValue>(
    () => ({ scrollToTop, scrollTo, stop, start }),
    [scrollToTop, scrollTo, stop, start]
  );

  return (
    // Penyedia nilai kontrol smooth-scroll Lenis ke seluruh komponen anak
    <LenisContext.Provider value={value}>{children}</LenisContext.Provider>
  );
}
