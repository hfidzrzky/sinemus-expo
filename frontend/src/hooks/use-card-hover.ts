/**
 * Custom Hook Animasi Hover Kartu (`use-card-hover.ts`)
 * Memberikan efek elevasi vertikal dan skala halus berbasis GPU menggunakan `gsap.quickTo`
 * pada perangkat pointer presisi, serta otomatis nonaktif pada perangkat sentuh atau reduced motion.
 */

// Hook inti React untuk efek samping lifecycle DOM dan referensi elemen
import { useEffect, useRef, type RefObject } from 'react';
// Utilitas animasi GSAP, parameter default motion, serta detektor aksesibilitas & kapabilitas pointer
import { gsap, MOTION_DEFAULTS, prefersReducedMotion, supportsHoverPointer } from '@/lib/motion';

/**
 * Opsi konfigurasi perilaku animasi hover pada elemen kartu.
 */
export interface UseCardHoverOptions {
  /** Vertical lift on hover in px (default -4) */
  yOffset?: number;
  /** Subtle scale on hover (default 1.015) */
  scale?: number;
  /** Disable hover motion conditionally */
  disabled?: boolean;
}

/**
 * Applies GPU-composited GSAP quickTo hover elevation (`y` + `scale`) to card elements
 * on pointer devices, automatically bypassing touch screens and reduced-motion users.
 * Menerapkan elevasi hover terakselerasi GPU ke elemen kartu khusus perangkat pointer.
 */
export function useCardHover<T extends HTMLElement>(
  externalRef?: RefObject<T | null>,
  options: UseCardHoverOptions = {}
): RefObject<T | null> {
  // Referensi internal cadangan apabila pemanggil tidak menyediakan `externalRef`
  const internalRef = useRef<T | null>(null);
  // Gunakan ref eksternal jika tersedia, atau fallback ke ref internal
  const targetRef = externalRef ?? internalRef;

  // Ekstrak parameter hover dengan nilai bawaan dari `MOTION_DEFAULTS`
  const {
    yOffset = MOTION_DEFAULTS.hoverY,
    scale = MOTION_DEFAULTS.hoverScale,
    disabled = false,
  } = options;

  // Daftarkan listener `mouseenter`/`mouseleave` dengan `gsap.quickTo` dan bersihkan properti saat unmount
  useEffect(() => {
    const el = targetRef.current;
    if (!el || disabled || typeof window === 'undefined') {
      return;
    }

    if (prefersReducedMotion() || !supportsHoverPointer()) {
      return;
    }

    // Setter tween cepat untuk properti transform `y` dan `scale`
    const yTo = gsap.quickTo(el, 'y', {
      duration: MOTION_DEFAULTS.hoverDuration,
      ease: MOTION_DEFAULTS.hoverEase,
    });
    const scaleTo = gsap.quickTo(el, 'scale', {
      duration: MOTION_DEFAULTS.hoverDuration,
      ease: MOTION_DEFAULTS.hoverEase,
    });

    /** Handler saat kursor masuk ke area kartu */
    const handleEnter = () => {
      yTo(yOffset);
      scaleTo(scale);
    };

    /** Handler saat kursor meninggalkan area kartu */
    const handleLeave = () => {
      yTo(0);
      scaleTo(1);
    };

    el.addEventListener('mouseenter', handleEnter);
    el.addEventListener('mouseleave', handleLeave);

    return () => {
      el.removeEventListener('mouseenter', handleEnter);
      el.removeEventListener('mouseleave', handleLeave);
      gsap.set(el, { clearProps: 'y,scale' });
    };
  }, [targetRef, yOffset, scale, disabled]);

  return targetRef;
}
