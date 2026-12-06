/**
 * @file usePlayerControls.ts
 * Berkas ini mendefinisikan custom hook headless `usePlayerControls` untuk mengelola seluruh interaksi pemutar video.
 * Mencakup kontrol play/pause, lompat waktu (seek relatif & absolut), volume/mute, mode layar penuh lintas browser,
 * auto-hide kontrol, deteksi orientasi mobile, serta pintasan keyboard desktop.
 */

// Mengimpor hook React untuk state, lifecycle event listener, memoize handler, dan referensi mutable
import { useState, useEffect, useCallback, useRef } from 'react';
// Mengimpor tipe state umpan balik visual saat pengguna melakukan seek maju/mundur
import type { SeekFeedbackState } from '../types';

/**
 * Opsi konfigurasi untuk custom hook `usePlayerControls`.
 */
export interface UsePlayerControlsOptions {
  /** Referensi ke elemen HTML5 <video> yang dikendalikan */
  videoRef: React.RefObject<HTMLVideoElement | null>;
  /** Referensi ke elemen kontainer pembungkus untuk mode fullscreen */
  containerRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Custom hook untuk mengelola state kontrol antarmuka pemutar video, event media, dan pintasan keyboard.
 */
export function usePlayerControls({ videoRef, containerRef }: UsePlayerControlsOptions) {
  // State status apakah video sedang diputar
  const [isPlaying, setIsPlaying] = useState(false);
  // State posisi waktu pemutaran saat ini dalam satuan detik
  const [currentTime, setCurrentTime] = useState(0);
  // State total durasi video dalam satuan detik
  const [duration, setDuration] = useState(0);
  // State tingkat volume suara (rentang 0.0 hingga 1.0)
  const [volume, setVolume] = useState(1);
  // State status apakah audio video sedang dibisukan
  const [isMuted, setIsMuted] = useState(false);
  // State status apakah pemutar sedang berada dalam mode layar penuh (fullscreen)
  const [isFullscreen, setIsFullscreen] = useState(false);
  // State visibilitas overlay kontrol antarmuka pemutar
  const [showControls, setShowControls] = useState(true);
  // State apakah pengguna sedang menggeser (scrubbing) bilah progres waktu
  const [isScrubbing, setIsScrubbing] = useState(false);
  // State indikator visual sementara ketika pengguna menekan tombol maju/mundur detik
  const [seekFeedback, setSeekFeedback] = useState<SeekFeedbackState | null>(null);

  // Referensi timer penyembunyian otomatis kontrol (auto-hide)
  const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Referensi timer untuk menghilangkan indikator feedback seek setelah jeda singkat
  const seekFeedbackTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Referensi penyimpan akumulasi detik seek saat pengguna mengetuk tombol seek berulang kali
  const accumulatedSecondsRef = useRef<number>(0);

  /**
   * Menampilkan kontrol dan mengatur ulang timer penyembunyian otomatis setelah 3.5 detik tidak aktif.
   */
  const resetHideTimer = useCallback(() => {
    setShowControls(true);
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
    }
    // Jika sedang diputar dan tidak sedang menggeser timeline, sembunyikan kontrol setelah 3.5 detik
    if (isPlaying && !isScrubbing) {
      hideTimerRef.current = setTimeout(() => {
        setShowControls(false);
      }, 3500);
    }
  }, [isPlaying, isScrubbing]);

  /**
   * Menangani ketukan layar (Mobile UX gaya YouTube): membalik visibilitas kontrol secara instan.
   */
  const handleScreenTap = useCallback(() => {
    setShowControls((prev) => {
      const next = !prev;
      if (hideTimerRef.current) {
        clearTimeout(hideTimerRef.current);
        hideTimerRef.current = null;
      }
      if (next && isPlaying) {
        hideTimerRef.current = setTimeout(() => {
          setShowControls(false);
        }, 4000);
      }
      return next;
    });
  }, [isPlaying]);

  /**
   * Membalik status Putar/Jeda pada elemen video dan menyegarkan timer auto-hide kontrol.
   */
  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
    resetHideTimer();
  }, [videoRef, resetHideTimer]);

  /**
   * Melompatkan waktu pemutaran secara relatif (maju/mundur N detik) dan memicu indikator ripple feedback.
   */
  const seekRelative = useCallback(
    (seconds: number) => {
      const video = videoRef.current;
      if (!video) return;

      const target = Math.min(Math.max(0, video.currentTime + seconds), video.duration || 0);
      video.currentTime = target;
      resetHideTimer();

      // Indikator Bayangan Animasi Maju / Mundur (YouTube Cinema Ripple)
      const direction: 'backward' | 'forward' = seconds < 0 ? 'backward' : 'forward';

      if (
        seekFeedbackTimerRef.current &&
        ((seconds < 0 && accumulatedSecondsRef.current < 0) ||
          (seconds > 0 && accumulatedSecondsRef.current > 0))
      ) {
        accumulatedSecondsRef.current += seconds;
      } else {
        accumulatedSecondsRef.current = seconds;
      }

      setSeekFeedback({
        direction,
        seconds: Math.abs(accumulatedSecondsRef.current),
        key: Date.now(),
      });

      if (seekFeedbackTimerRef.current) {
        clearTimeout(seekFeedbackTimerRef.current);
      }
      seekFeedbackTimerRef.current = setTimeout(() => {
        setSeekFeedback(null);
        accumulatedSecondsRef.current = 0;
        seekFeedbackTimerRef.current = null;
      }, 750);
    },
    [videoRef, resetHideTimer]
  );

  /**
   * Mengatur posisi waktu pemutaran video ke detik absolut tertentu (digunakan saat klik/geser scrubber).
   */
  const seekTo = useCallback(
    (timeInSeconds: number) => {
      const video = videoRef.current;
      if (!video) return;

      video.currentTime = Math.min(Math.max(0, timeInSeconds), video.duration || 0);
      setCurrentTime(video.currentTime);
    },
    [videoRef]
  );

  /**
   * Membalik status bisu (mute/unmute) audio video dan memulihkan volume minimal jika sebelumnya 0.
   */
  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = !video.muted;
    setIsMuted(video.muted);
    if (!video.muted && video.volume === 0) {
      video.volume = 0.5;
      setVolume(0.5);
    }
    resetHideTimer();
  }, [videoRef, resetHideTimer]);

  /**
   * Mengubah tingkat volume suara video dalam rentang 0 hingga 1 serta menyinkronkan status mute.
   */
  const changeVolume = useCallback(
    (newVolume: number) => {
      const video = videoRef.current;
      if (!video) return;

      const clamped = Math.min(Math.max(0, newVolume), 1);
      video.volume = clamped;
      video.muted = clamped === 0;
      setVolume(clamped);
      setIsMuted(clamped === 0);
      resetHideTimer();
    },
    [videoRef, resetHideTimer]
  );

  /**
   * Mengaktifkan atau menonaktifkan mode layar penuh pada kontainer pemutar (termasuk fallback WebKit/iOS & kunci orientasi landscape).
   */
  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current;
    const video = videoRef.current;
    if (!container) return;

    try {
      const isCurrentlyFullscreen = Boolean(
        document.fullscreenElement ||
        (document as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement
      );

      if (!isCurrentlyFullscreen) {
        if (container.requestFullscreen) {
          await container.requestFullscreen();
        } else if (
          (container as unknown as { webkitRequestFullscreen?: () => Promise<void> })
            .webkitRequestFullscreen
        ) {
          await (
            container as unknown as { webkitRequestFullscreen: () => Promise<void> }
          ).webkitRequestFullscreen();
        } else if (
          video &&
          (video as unknown as { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen
        ) {
          (video as unknown as { webkitEnterFullscreen: () => void }).webkitEnterFullscreen();
        }

        // Kunci orientasi landscape untuk sensasi bioskop mobile (jika didukung)
        const screenObj = window.screen as unknown as {
          orientation?: { lock?: (orientation: string) => Promise<void> };
        };
        if (screenObj?.orientation?.lock) {
          try {
            await screenObj.orientation.lock('landscape');
          } catch {
            // Abaikan jika orientasi tidak diizinkan oleh peramban
          }
        }
      } else {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (
          (document as unknown as { webkitExitFullscreen?: () => Promise<void> })
            .webkitExitFullscreen
        ) {
          await (
            document as unknown as { webkitExitFullscreen: () => Promise<void> }
          ).webkitExitFullscreen();
        }

        const screenObj = window.screen as unknown as { orientation?: { unlock?: () => void } };
        if (screenObj?.orientation?.unlock) {
          try {
            screenObj.orientation.unlock();
          } catch {
            // Abaikan
          }
        }
      }
    } catch {
      // Abaikan penolakan izin fullscreen dari peramban
    }
    resetHideTimer();
  }, [containerRef, videoRef, resetHideTimer]);

  // Mendaftarkan Event Listener bawaan elemen <video> (play, pause, timeupdate, loadedmetadata, ended)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const onPlay = () => setIsPlaying(true);
    const onPause = () => {
      setIsPlaying(false);
      setShowControls(true);
    };
    const onTimeUpdate = () => {
      if (!isScrubbing) {
        setCurrentTime(video.currentTime);
      }
    };
    const onLoadedMetadata = () => {
      setDuration(video.duration || 0);
      setVolume(video.volume);
      setIsMuted(video.muted);
    };
    const onEnded = () => {
      setIsPlaying(false);
      setShowControls(true);
    };

    video.addEventListener('play', onPlay);
    video.addEventListener('pause', onPause);
    video.addEventListener('timeupdate', onTimeUpdate);
    video.addEventListener('loadedmetadata', onLoadedMetadata);
    video.addEventListener('ended', onEnded);

    return () => {
      video.removeEventListener('play', onPlay);
      video.removeEventListener('pause', onPause);
      video.removeEventListener('timeupdate', onTimeUpdate);
      video.removeEventListener('loadedmetadata', onLoadedMetadata);
      video.removeEventListener('ended', onEnded);
    };
  }, [videoRef, isScrubbing]);

  // Memantau perubahan status layar penuh (standar W3C & iOS Safari WebKit)
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(
        Boolean(
          document.fullscreenElement ||
          (document as unknown as { webkitFullscreenElement?: Element }).webkitFullscreenElement
        )
      );
    };

    const video = videoRef.current;
    const onWebkitBeginFs = () => setIsFullscreen(true);
    const onWebkitEndFs = () => setIsFullscreen(false);

    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    if (video) {
      video.addEventListener('webkitbeginfullscreen', onWebkitBeginFs);
      video.addEventListener('webkitendfullscreen', onWebkitEndFs);
    }

    return () => {
      document.removeEventListener('fullscreenchange', onFsChange);
      document.removeEventListener('webkitfullscreenchange', onFsChange);
      if (video) {
        video.removeEventListener('webkitbeginfullscreen', onWebkitBeginFs);
        video.removeEventListener('webkitendfullscreen', onWebkitEndFs);
      }
    };
  }, [videoRef]);

  // Memantau perubahan orientasi fisik perangkat (UX Cinema saat ponsel diputar ke landscape)
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleOrientation = () => {
      resetHideTimer();
    };

    window.addEventListener('orientationchange', handleOrientation);
    const mql = window.matchMedia?.('(orientation: landscape)');
    mql?.addEventListener?.('change', handleOrientation);

    return () => {
      window.removeEventListener('orientationchange', handleOrientation);
      mql?.removeEventListener?.('change', handleOrientation);
    };
  }, [resetHideTimer]);

  // Mendaftarkan Pintasan Keyboard Desktop (Spasi/K = Play/Pause, Panah/J/L = Seek 10s, F = Fullscreen, M = Mute)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      // Jangan cegat input jika user sedang mengetik di elemen input atau textarea
      const target = e.target as HTMLElement;
      if (target?.tagName === 'INPUT' || target?.tagName === 'TEXTAREA') return;

      if (e.key === ' ' || e.key === 'k' || e.key === 'K') {
        e.preventDefault();
        togglePlay();
      } else if (e.key === 'ArrowLeft' || e.key === 'j' || e.key === 'J') {
        e.preventDefault();
        seekRelative(-10);
      } else if (e.key === 'ArrowRight' || e.key === 'l' || e.key === 'L') {
        e.preventDefault();
        seekRelative(10);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        toggleFullscreen();
      } else if (e.key === 'm' || e.key === 'M') {
        e.preventDefault();
        toggleMute();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [togglePlay, seekRelative, toggleFullscreen, toggleMute]);

  // Mengembalikan seluruh state dan handler kontrol untuk dikonsumsi oleh komponen UI pemutar
  return {
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isFullscreen,
    showControls,
    isScrubbing,
    setIsScrubbing,
    togglePlay,
    seekRelative,
    seekTo,
    toggleMute,
    changeVolume,
    toggleFullscreen,
    resetHideTimer,
    handleScreenTap,
    seekFeedback,
  };
}
