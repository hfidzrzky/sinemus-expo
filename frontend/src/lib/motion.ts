/**
 * Konfigurasi & Utilitas Motion Global (`motion.ts`)
 * Mengelola registrasi plugin GSAP ScrollTrigger satu kali, konstanta parameter animasi
 * standar (reveal, hover, Lenis), serta deteksi preferensi aksesibilitas & kapabilitas pointer.
 */

// Inti mesin animasi GSAP untuk tween dan quickTo berbasis GPU
import gsap from 'gsap';
// Plugin ScrollTrigger GSAP untuk memicu animasi saat elemen masuk ke viewport
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Penanda agar registrasi plugin `ScrollTrigger` hanya dijalankan sekali di browser */
let isPluginRegistered = false;

/**
 * Registers GSAP ScrollTrigger once in browser environments.
 * Mendaftarkan plugin GSAP ScrollTrigger satu kali di lingkungan browser.
 */
export function ensureGsapPlugins(): void {
  if (typeof window === 'undefined' || isPluginRegistered) {
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  isPluginRegistered = true;
}

/** Media query CSS untuk mendeteksi preferensi pengurangan gerak (reduced motion) OS/browser */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';
/** Media query CSS untuk mendeteksi perangkat dengan pointer presisi yang mendukung hover */
export const HOVER_CAPABLE_QUERY = '(hover: hover) and (pointer: fine)';

/**
 * Konstanta nilai bawaan animasi scroll-reveal, hover kartu, dan smooth-scroll Lenis.
 */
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
 * Mengembalikan `true` apabila pengguna mengaktifkan mode pengurangan animasi di OS/browser.
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Returns true on pointer devices that support fine hover interactions.
 * Mengembalikan `true` pada perangkat dengan pointer presisi (bukan layar sentuh murni).
 */
export function supportsHoverPointer(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(HOVER_CAPABLE_QUERY).matches;
}

/** Ekspor ulang `gsap` dan `ScrollTrigger` sebagai pintu tunggal modul motion */
export { gsap, ScrollTrigger };
