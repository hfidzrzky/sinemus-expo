import { useEffect, useRef, type RefObject } from 'react';
import { gsap, MOTION_DEFAULTS, prefersReducedMotion, supportsHoverPointer } from '@/lib/motion';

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
 */
export function useCardHover<T extends HTMLElement>(
  externalRef?: RefObject<T | null>,
  options: UseCardHoverOptions = {}
): RefObject<T | null> {
  const internalRef = useRef<T | null>(null);
  const targetRef = externalRef ?? internalRef;

  const {
    yOffset = MOTION_DEFAULTS.hoverY,
    scale = MOTION_DEFAULTS.hoverScale,
    disabled = false,
  } = options;

  useEffect(() => {
    const el = targetRef.current;
    if (!el || disabled || typeof window === 'undefined') {
      return;
    }

    if (prefersReducedMotion() || !supportsHoverPointer()) {
      return;
    }

    const yTo = gsap.quickTo(el, 'y', {
      duration: MOTION_DEFAULTS.hoverDuration,
      ease: MOTION_DEFAULTS.hoverEase,
    });
    const scaleTo = gsap.quickTo(el, 'scale', {
      duration: MOTION_DEFAULTS.hoverDuration,
      ease: MOTION_DEFAULTS.hoverEase,
    });

    const handleEnter = () => {
      yTo(yOffset);
      scaleTo(scale);
    };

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
