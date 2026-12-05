import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let isPluginRegistered = false;

/**
 * Registers GSAP ScrollTrigger once in browser environments.
 */
export function ensureGsapPlugins(): void {
  if (typeof window === 'undefined' || isPluginRegistered) {
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  isPluginRegistered = true;
}

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
export const HOVER_CAPABLE_QUERY = '(hover: hover) and (pointer: fine)';

export const MOTION_DEFAULTS = {
  revealDuration: 0.42,
  revealDistance: 12,
  revealEase: 'power2.out',
  staggerInterval: 0.045,
  hoverDuration: 0.25,
  hoverEase: 'power2.out',
  hoverY: -4,
  hoverScale: 1.015,
  lenisLerp: 0.1,
  lenisWheelMultiplier: 1.0,
} as const;

/**
 * Returns true when the user has enabled reduced motion at the OS/browser level.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Returns true on pointer devices that support fine hover interactions.
 */
export function supportsHoverPointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(HOVER_CAPABLE_QUERY).matches;
}

export { gsap, ScrollTrigger };
