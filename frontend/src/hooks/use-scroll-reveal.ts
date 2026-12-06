/**
 * Custom Hook Animasi Kemunculan Scroll (`use-scroll-reveal.ts`)
 * Mengatur animasi masuk elemen bertanda `[data-reveal]` dan `[data-reveal-stagger]`/`[data-reveal-item]`
 * menggunakan GSAP & ScrollTrigger satu kali per elemen, dengan dukungan penuh `prefers-reduced-motion`
 * dan pembaruan layout dinamis via `ResizeObserver`.
 */

// Hook efek samping React dan tipe referensi elemen kontainer
import { useEffect, type RefObject } from 'react';
// Inisialisasi plugin GSAP, instance ScrollTrigger, konstanta motion, dan query reduced-motion
import {
  ensureGsapPlugins,
  gsap,
  ScrollTrigger,
  MOTION_DEFAULTS,
  REDUCED_MOTION_QUERY,
} from '@/lib/motion';

/**
 * Opsi konfigurasi animasi kemunculan elemen saat scroll.
 */
export interface UseScrollRevealOptions {
  /** Jeda awal sebelum animasi dijalankan (dalam detik) */
  delay?: number;
  /** Jarak pergeseran vertikal awal dalam piksel */
  yOffset?: number;
  /** Posisi pemicu ScrollTrigger relatif terhadap viewport (default `'top 96%'`) */
  start?: string;
}

/**
 * Mengambil elemen kontainer sendiri (jika cocok selector) beserta seluruh turunannya yang cocok.
 */
function querySelfAndDescendants(container: HTMLElement, selector: string): HTMLElement[] {
  const matched: HTMLElement[] = [];
  if (container.matches(selector)) {
    matched.push(container);
  }
  matched.push(...Array.from(container.querySelectorAll<HTMLElement>(selector)));
  return matched;
}

/**
 * Menandai daftar elemen HTML dengan atribut `data-revealed="true"` agar tidak dianimasikan ulang.
 */
function markElementsRevealed(elements: ReadonlyArray<Element>): void {
  elements.forEach((el) => {
    if (el instanceof HTMLElement) {
      el.dataset.revealed = 'true';
    }
  });
}

/**
 * Animates `[data-reveal]` and `[data-reveal-stagger]` / `[data-reveal-item]`
 * elements cleanly once per element as they enter the viewport.
 * Below-the-fold targets are pre-hidden inside `gsap.context()` before triggers fire
 * so elements never render half-visible and flash back to opacity 0 mid-scroll.
 * Mengatur animasi kemunculan satu kali untuk elemen di dalam viewport dan di bawah fold.
 */
export function useScrollReveal(
  containerRef: RefObject<HTMLElement | null>,
  deps: ReadonlyArray<unknown> = [],
  options: UseScrollRevealOptions = {}
): void {
  // Ekstrak opsi dengan nilai default dari `MOTION_DEFAULTS`
  const { delay = 0, yOffset = MOTION_DEFAULTS.revealDistance, start = 'top 96%' } = options;
  // Serialisasi array dependensi tambahan menjadi kunci string stabil untuk `useEffect`
  const depsKey = deps.map((d) => String(d)).join('|');

  // Setup GSAP matchMedia, ScrollTrigger, dan ResizeObserver untuk animasi reveal konten
  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') {
      return;
    }

    ensureGsapPlugins();
    const mm = gsap.matchMedia();

    // Cabang aksesibilitas: langsung tampilkan semua target tanpa animasi jika reduced-motion aktif
    mm.add(REDUCED_MOTION_QUERY, () => {
      const allNodes = querySelfAndDescendants(container, '[data-reveal], [data-reveal-item]');
      gsap.set(allNodes, { clearProps: 'opacity,transform,willChange' });
      markElementsRevealed(allNodes);
    });

    // Cabang animasi penuh saat pengguna tidak membatasi gerakan
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      let isDisposed = false;
      let refreshRafId = 0;

      /** Menjadwalkan pembaruan posisi `ScrollTrigger` secara debounced via `requestAnimationFrame` */
      const scheduleRefresh = () => {
        if (isDisposed) return;
        window.cancelAnimationFrame(refreshRafId);
        refreshRafId = window.requestAnimationFrame(() => {
          if (!isDisposed) {
            ScrollTrigger.refresh();
          }
        });
      };

      // Konteks GSAP terisolasi pada kontainer agar pembersihan animasi aman saat unmount
      const ctx = gsap.context(() => {
        const viewportThreshold = window.innerHeight * 0.96;

        // Kumpulkan elemen `[data-reveal]` tingkat atas yang belum pernah dimunculkan
        const revealNodes = querySelfAndDescendants(container, '[data-reveal]').filter(
          (node) =>
            node.dataset.revealed !== 'true' &&
            !node.parentElement?.closest('[data-reveal], [data-reveal-stagger]')
        );

        revealNodes.forEach((node, index) => {
          const revealType = node.dataset.reveal;
          const isHeading = revealType === 'heading';
          const itemDistance = isHeading ? Math.max(8, yOffset - 2) : yOffset;
          const itemDelay = delay + (isHeading ? Math.min(index * 0.03, 0.12) : 0);
          const rect = node.getBoundingClientRect();

          // Lewati elemen yang posisinya sudah tergulir di atas viewport
          if (rect.bottom <= 0) {
            node.dataset.revealed = 'true';
            return;
          }

          // Animasikan langsung elemen yang sudah berada di dalam area pandang awal
          if (rect.top < viewportThreshold) {
            gsap.fromTo(
              node,
              { opacity: 0, y: itemDistance, willChange: 'transform,opacity' },
              {
                opacity: 1,
                y: 0,
                duration: MOTION_DEFAULTS.revealDuration,
                delay: itemDelay,
                ease: MOTION_DEFAULTS.revealEase,
                clearProps: 'y,opacity,willChange',
                onStart: () => {
                  node.dataset.revealed = 'true';
                },
              }
            );
            return;
          }

          // Sembunyikan terlebih dahulu elemen di bawah fold dan picu via ScrollTrigger saat masuk layar
          gsap.set(node, { opacity: 0, y: itemDistance, willChange: 'transform,opacity' });
          gsap.to(node, {
            opacity: 1,
            y: 0,
            duration: MOTION_DEFAULTS.revealDuration,
            delay: itemDelay,
            ease: MOTION_DEFAULTS.revealEase,
            clearProps: 'y,opacity,willChange',
            scrollTrigger: {
              trigger: node,
              start,
              once: true,
              invalidateOnRefresh: true,
            },
            onStart: () => {
              node.dataset.revealed = 'true';
            },
          });
        });

        // Kumpulkan grup `[data-reveal-stagger]` untuk animasi beruntun antar item kartu/daftar
        const staggerContainers = querySelfAndDescendants(
          container,
          '[data-reveal-stagger]'
        ).filter(
          (group) =>
            !group.parentElement?.closest('[data-reveal-stagger]') &&
            !group.closest('[data-reveal]')
        );

        staggerContainers.forEach((group) => {
          const items = Array.from(
            group.querySelectorAll<HTMLElement>('[data-reveal-item]')
          ).filter(
            (item) =>
              item.dataset.revealed !== 'true' &&
              item.closest('[data-reveal-stagger]') === group &&
              !item.closest('[data-reveal]')
          );

          if (items.length === 0) {
            return;
          }

          // Kelompokkan item berdasarkan posisi vertikalnya terhadap viewport
          const passedItems: HTMLElement[] = [];
          const inViewItems: HTMLElement[] = [];
          const belowFoldItems: HTMLElement[] = [];

          items.forEach((item) => {
            const rect = item.getBoundingClientRect();
            if (rect.bottom <= 0) {
              passedItems.push(item);
            } else if (rect.top < viewportThreshold) {
              inViewItems.push(item);
            } else {
              belowFoldItems.push(item);
            }
          });

          if (passedItems.length > 0) {
            markElementsRevealed(passedItems);
          }

          // Animasikan beruntun item yang sudah tampak di viewport
          if (inViewItems.length > 0) {
            gsap.fromTo(
              inViewItems,
              { opacity: 0, y: yOffset, willChange: 'transform,opacity' },
              {
                opacity: 1,
                y: 0,
                duration: MOTION_DEFAULTS.revealDuration,
                stagger: MOTION_DEFAULTS.staggerInterval,
                ease: MOTION_DEFAULTS.revealEase,
                overwrite: 'auto',
                clearProps: 'y,opacity,willChange',
                onStart: () => markElementsRevealed(inViewItems),
              }
            );
          }

          // Gunakan `ScrollTrigger.batch` untuk memunculkan item di bawah fold secara berkelompok
          if (belowFoldItems.length > 0) {
            gsap.set(belowFoldItems, {
              opacity: 0,
              y: yOffset,
              willChange: 'transform,opacity',
            });

            ScrollTrigger.batch(belowFoldItems, {
              start,
              once: true,
              onEnter: (batch) => {
                if (isDisposed) return;
                ctx.add(() => {
                  gsap.to(batch, {
                    opacity: 1,
                    y: 0,
                    duration: MOTION_DEFAULTS.revealDuration,
                    stagger: MOTION_DEFAULTS.staggerInterval,
                    ease: MOTION_DEFAULTS.revealEase,
                    overwrite: 'auto',
                    clearProps: 'y,opacity,willChange',
                    onStart: () => markElementsRevealed(batch),
                  });
                });
              },
            });
          }
        });
      }, container);

      scheduleRefresh();

      // Pantau perubahan tinggi kontainer (misal data asinkron baru dimuat) agar posisi trigger tetap akurat
      let resizeObserver: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(scheduleRefresh);
        resizeObserver.observe(container);
      }

      return () => {
        isDisposed = true;
        window.cancelAnimationFrame(refreshRafId);
        resizeObserver?.disconnect();
        ctx.revert();
      };
    });

    return () => {
      mm.revert();
    };
  }, [containerRef, delay, yOffset, start, depsKey]);
}
