/**
 * Hook Headless Kontrol Pemutar Video Streaming (useMovieWatchPlayer)
 * Mengelola state pemutaran HTML5 video/HLS, kontrol audio, seeking, layar penuh, serta pemulihan token kedaluwarsa.
 */

// Hook React untuk state pemutar, event listener DOM, referensi elemen, dan memoized handler
import { useState, useEffect, useRef, useCallback } from 'react';

// Opsi inisialisasi untuk hook pemutar video streaming film
export interface UseMovieWatchPlayerOptions {
  src?: string | null;
  autoPlay?: boolean;
  onEnded?: () => void;
  onTokenExpired?: () => Promise<string | null | void>;
}

// Kumpulan state reaktif pemutar video untuk dirender oleh komponen UI
export interface MovieWatchPlayerState {
  isPlaying: boolean;
  isMuted: boolean;
  volume: number;
  currentTime: number;
  duration: number;
  bufferedPercent: number;
  isFullscreen: boolean;
  isBuffering: boolean;
  playbackRate: number;
  hasError: boolean;
  errorMessage: string | null;
  isRecoveringToken: boolean;
}

// Kumpulan ref elemen dan fungsi kontrol pemutar video yang diekspos ke UI
export interface MovieWatchPlayerControls {
  videoRef: React.RefObject<HTMLVideoElement>;
  containerRef: React.RefObject<HTMLDivElement>;
  play: () => Promise<void>;
  pause: () => void;
  togglePlay: () => void;
  toggleMute: () => void;
  setVolume: (val: number) => void;
  seek: (seconds: number) => void;
  seekRelative: (deltaSeconds: number) => void;
  toggleFullscreen: () => Promise<void>;
  setPlaybackRate: (rate: number) => void;
  retryPlayback: () => Promise<void>;
}

// Gabungan state dan kontrol yang dikembalikan oleh hook useMovieWatchPlayer
export type UseMovieWatchPlayerReturn = MovieWatchPlayerState & MovieWatchPlayerControls;

/**
 * Headless Hook: Kontrol Pemutar Film Cloudflare Stream HLS & Token Recovery
 */
// Ekspor custom hook headless untuk kontrol pemutar video streaming
export function useMovieWatchPlayer({
  src,
  autoPlay = false,
  onEnded,
  onTokenExpired,
}: UseMovieWatchPlayerOptions = {}): UseMovieWatchPlayerReturn {
  // Referensi ke elemen <video> dan kontainer pembungkus untuk mode layar penuh
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // State reaktif status pemutaran, audio, progres waktu, kecepatan, dan error
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolumeState] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bufferedPercent, setBufferedPercent] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [playbackRate, setPlaybackRateState] = useState(1);
  const [hasError, setHasError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isRecoveringToken, setIsRecoveringToken] = useState(false);

  // Simpan posisi terakhir untuk pemulihan error token kedaluwarsa (token expired error recovery)
  const lastPlaybackPositionRef = useRef<number>(0);

  // Referensi callback onEnded agar event listener tidak perlu didaftarkan ulang
  const onEndedRef = useRef(onEnded);
  // Efek pembaruan referensi callback onEnded
  useEffect(() => {
    onEndedRef.current = onEnded;
  });

  // Referensi callback onTokenExpired untuk pembaruan token saat stream gagal
  const onTokenExpiredRef = useRef(onTokenExpired);
  // Efek pembaruan referensi callback onTokenExpired
  useEffect(() => {
    onTokenExpiredRef.current = onTokenExpired;
  });

  // 1. Play & Pause: Handler untuk memulai pemutaran video secara asinkron
  const play = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;
    try {
      await video.play();
    } catch (err: unknown) {
      if (err instanceof Error && err.name !== 'AbortError') {
        setHasError(true);
        setErrorMessage('Gagal memulai pemutaran film.');
      }
    }
  }, []);

  // Handler untuk menjeda pemutaran video
  const pause = useCallback(() => {
    videoRef.current?.pause();
  }, []);

  // Handler toggle antara play dan pause sesuai status video saat ini
  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void play();
    } else {
      pause();
    }
  }, [play, pause]);

  // 2. Mute & Volume: Handler toggle bisu (mute/unmute)
  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  }, []);

  // Handler pengatur volume audio dalam rentang 0 sampai 1
  const setVolume = useCallback((val: number) => {
    const video = videoRef.current;
    if (!video) return;
    const clamped = Math.max(0, Math.min(1, val));
    video.volume = clamped;
    video.muted = clamped === 0;
    setVolumeState(clamped);
    setIsMuted(video.muted);
  }, []);

  // 3. Seeking: Handler melompat ke detik tertentu pada durasi video
  const seek = useCallback((seconds: number) => {
    const video = videoRef.current;
    if (!video || !isFinite(video.duration)) return;
    const clamped = Math.max(0, Math.min(video.duration, seconds));
    video.currentTime = clamped;
    setCurrentTime(clamped);
    lastPlaybackPositionRef.current = clamped;
  }, []);

  // Handler lompat waktu relatif (maju atau mundur beberapa detik dari posisi saat ini)
  const seekRelative = useCallback(
    (deltaSeconds: number) => {
      const video = videoRef.current;
      if (!video) return;
      seek(video.currentTime + deltaSeconds);
    },
    [seek]
  );

  // 4. Fullscreen: Handler masuk/keluar mode layar penuh dengan fallback Safari iOS
  const toggleFullscreen = useCallback(async () => {
    const container = containerRef.current || videoRef.current;
    if (!container) return;

    if (!document.fullscreenElement) {
      try {
        await container.requestFullscreen();
      } catch {
        // Fallback untuk Safari iOS menggunakan webkitEnterFullscreen
        const video = videoRef.current;
        if (video && 'webkitEnterFullscreen' in video) {
          (video as unknown as { webkitEnterFullscreen: () => void }).webkitEnterFullscreen();
        }
      }
    } else {
      await document.exitFullscreen().catch(() => {});
    }
  }, []);

  // 5. Playback Rate: Handler pengubah kecepatan pemutaran video
  const setPlaybackRate = useCallback((rate: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.playbackRate = rate;
    setPlaybackRateState(rate);
  }, []);

  // 6. Token Expiration Error Recovery: Meminta ulang token stream dan memulihkan posisi tonton terakhir
  const retryPlayback = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;

    const savedPosition = lastPlaybackPositionRef.current;
    setIsRecoveringToken(true);
    setHasError(false);
    setErrorMessage(null);

    try {
      if (onTokenExpiredRef.current) {
        await onTokenExpiredRef.current();
      }

      // Pulihkan posisi tonton terakhir dan lanjutkan pemutaran
      video.load();
      video.currentTime = savedPosition;
      await video.play().catch(() => {});
    } catch (err: unknown) {
      setHasError(true);
      setErrorMessage(
        err instanceof Error ? err.message : 'Sesi sewa telah berakhir atau tidak dapat diperbarui.'
      );
    } finally {
      setIsRecoveringToken(false);
    }
  }, []);

  // 7. Video Element Event Listeners: Sinkronisasi event native elemen <video> ke state React
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Listener saat video mulai diputar atau dijeda
    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    // Listener saat video melakukan buffering atau kembali lancar diputar
    const handleWaiting = () => setIsBuffering(true);
    const handlePlaying = () => {
      setIsBuffering(false);
      setHasError(false);
      setErrorMessage(null);
    };

    // Listener pembaruan waktu berjalan dan persentase buffer video
    const handleTimeUpdate = () => {
      setCurrentTime(video.currentTime);
      lastPlaybackPositionRef.current = video.currentTime;

      // Hitung persentase buffer yang sudah terunduh
      if (video.buffered.length > 0 && isFinite(video.duration) && video.duration > 0) {
        const bufferedEnd = video.buffered.end(video.buffered.length - 1);
        setBufferedPercent(Math.min(100, (bufferedEnd / video.duration) * 100));
      }
    };

    // Listener pembaruan total durasi video ketika metadata termuat
    const handleDurationChange = () => {
      if (isFinite(video.duration)) {
        setDuration(video.duration);
      }
    };

    // Listener perubahan volume dan status mute
    const handleVolumeChange = () => {
      setVolumeState(video.volume);
      setIsMuted(video.muted);
    };

    // Listener perubahan kecepatan pemutaran video
    const handleRateChange = () => {
      setPlaybackRateState(video.playbackRate);
    };

    // Listener saat pemutaran video selesai
    const handleEnded = () => {
      setIsPlaying(false);
      onEndedRef.current?.();
    };

    // Listener penanganan error pemutaran termasuk deteksi token kedaluwarsa otomatis
    const handleError = () => {
      setIsBuffering(false);
      setIsPlaying(false);

      // Periksa apakah kegagalan berasal dari gangguan jaringan/sumber akibat token kedaluwarsa
      const error = video.error;
      const isLikelyTokenExpired =
        error?.code === MediaError.MEDIA_ERR_NETWORK ||
        error?.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED;

      if (isLikelyTokenExpired && onTokenExpiredRef.current) {
        void retryPlayback();
      } else {
        setHasError(true);
        setErrorMessage('Terjadi gangguan saat memutar video streaming. Silakan coba kembali.');
      }
    };

    // Daftarkan seluruh event listener ke elemen video
    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('durationchange', handleDurationChange);
    video.addEventListener('volumechange', handleVolumeChange);
    video.addEventListener('ratechange', handleRateChange);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('error', handleError);

    // Bersihkan seluruh event listener saat komponen unmount atau dependency berubah
    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('durationchange', handleDurationChange);
      video.removeEventListener('volumechange', handleVolumeChange);
      video.removeEventListener('ratechange', handleRateChange);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('error', handleError);
    };
  }, [retryPlayback]);

  // 8. Fullscreen Change Listener: Menyinkronkan status fullscreen browser ke state React
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  // 9. Source change auto-play: Memutar otomatis lewat elemen video native tanpa setState sinkron di dalam efek
  useEffect(() => {
    if (!src || !autoPlay) return;
    const video = videoRef.current;
    if (video) {
      void video.play().catch(() => {});
    }
  }, [src, autoPlay]);

  // Kembalikan gabungan state reaktif, ref elemen, dan fungsi kontrol pemutar video
  return {
    videoRef,
    containerRef,
    isPlaying,
    isMuted,
    volume,
    currentTime,
    duration,
    bufferedPercent,
    isFullscreen,
    isBuffering,
    playbackRate,
    hasError,
    errorMessage,
    isRecoveringToken,
    play,
    pause,
    togglePlay,
    toggleMute,
    setVolume,
    seek,
    seekRelative,
    toggleFullscreen,
    setPlaybackRate,
    retryPlayback,
  };
}
