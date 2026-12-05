import React, { useEffect, useRef, useCallback, useMemo } from 'react';
import Lenis from 'lenis';
import {
  ensureGsapPlugins,
  gsap,
  ScrollTrigger,
  MOTION_DEFAULTS,
  REDUCED_MOTION_QUERY,
  prefersReducedMotion,
} from '@/lib/motion';
import { LenisContext, type LenisContextValue } from './lenis-context';

export interface LenisProviderProps {
  children: React.ReactNode;
  currentPath: string;
}

/**
 * Provides global Lenis smooth scrolling synchronized with GSAP ScrollTrigger,
 * automatically pausing on full-screen video playback (/watch/*), open modals,
 * and tearing down cleanly when prefers-reduced-motion is active.
 */
export function LenisProvider({ children, currentPath }: LenisProviderProps): React.JSX.Element {
  const lenisRef = useRef<Lenis | null>(null);
  const currentPathRef = useRef(currentPath);
  const isWatchRoute = currentPath.startsWith('/watch/');

  useEffect(() => {
    currentPathRef.current = currentPath;
  }, [currentPath]);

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

      handleLenisScroll = () => {
        ScrollTrigger.update();
      };
      lenis.on('scroll', handleLenisScroll);

      updateTicker = (time: number) => {
        lenis.raf(time * 1000);
      };
      gsap.ticker.add(updateTicker);
      gsap.ticker.lagSmoothing(0);

      const syncBodyOverflowLock = () => {
        const isBodyLocked = document.body.style.overflow === 'hidden';
        if (isBodyLocked || currentPathRef.current.startsWith('/watch/')) {
          lenis.stop();
        } else {
          lenis.start();
        }
      };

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

  const scrollToTop = useCallback((immediate = false) => {
    const shouldBeImmediate = immediate || prefersReducedMotion();
    const lenis = lenisRef.current;
    if (lenis) {
      lenis.scrollTo(0, shouldBeImmediate ? { immediate: true } : undefined);
      return;
    }
    window.scrollTo({ top: 0, behavior: shouldBeImmediate ? 'auto' : 'smooth' });
  }, []);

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

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const value = useMemo<LenisContextValue>(
    () => ({ scrollToTop, scrollTo, stop, start }),
    [scrollToTop, scrollTo, stop, start]
  );

  return <LenisContext.Provider value={value}>{children}</LenisContext.Provider>;
}
