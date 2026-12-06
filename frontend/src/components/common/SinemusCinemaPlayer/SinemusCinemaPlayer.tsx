/**
 * @file SinemusCinemaPlayer.tsx
 * Berkas ini mendefinisikan komponen utama pemutar video sinema kustom Sinemus berbasis Shaka Player (HLS/ABR).
 * Mengorkestrasi elemen video native, kontrol interaksi desktop/mobile, pemilihan resolusi, indikator seek, watermark anti-pembajakan, serta overlay error/buffering.
 */

// Mengimpor React serta hook useRef, useState, dan useCallback untuk referensi elemen DOM dan manajemen state retry
import React, { useRef, useState, useCallback } from 'react';
// Mengimpor hook mesin Shaka Player untuk memuat manifest Cloudflare Stream dan kontrol track resolusi
import { useShakaPlayer } from './hooks/useShakaPlayer';
// Mengimpor hook interaksi kontrol pemutar (play/pause, seek, volume, fullscreen, auto-hide)
import { usePlayerControls } from './hooks/usePlayerControls';
// Mengimpor komponen header pemutar (tombol kembali dan judul film)
import { SinemusPlayerHeader } from './components/SinemusPlayerHeader';
// Mengimpor komponen kontrol cepat di tengah layar (mundur 10s, play/pause, maju 10s)
import { SinemusCenterControls } from './components/SinemusCenterControls';
// Mengimpor komponen indikator animasi lompatan waktu seek
import { SinemusSeekIndicator } from './components/SinemusSeekIndicator';
// Mengimpor komponen bilah kontrol bawah (scrubber progress, volume, resolusi, fullscreen)
import { SinemusPlayerControls } from './components/SinemusPlayerControls';
// Mengimpor komponen overlay status buffering dan layar fallback error
import { SinemusPlayerOverlay } from './components/SinemusPlayerOverlay';
// Mengimpor tipe properti komponen SinemusCinemaPlayer
import type { SinemusCinemaPlayerProps } from './types';

/**
 * Komponen utama pemutar video sinema Sinemus dengan dukungan streaming adaptif Cloudflare Stream dan kontrol penuh.
 */
export const SinemusCinemaPlayer: React.FC<SinemusCinemaPlayerProps> = ({
  manifestUrl,
  videoUid,
  signedToken,
  title,
  autoplay = true,
  onBack,
  onError,
  className = '',
  isVoD = false,
  watermarkText,
  topRightBadge,
}) => {
  // Referensi elemen kontainer terluar pemutar untuk manajemen mode layar penuh (fullscreen)
  const containerRef = useRef<HTMLDivElement | null>(null);
  // Referensi elemen HTML5 <video> tempat Shaka Player menempelkan aliran media
  const videoRef = useRef<HTMLVideoElement | null>(null);
  // State counter untuk memaksa remount komponen pemutar saat pengguna menekan tombol muat ulang
  const [retryKey, setRetryKey] = useState(0);

  // 1. Inisialisasi Hook Mesin Shaka Player (streaming manifest, ABR, dan track resolusi)
  const { isBuffering, errorMessage, tracks, selectedTrackId, changeResolution } = useShakaPlayer({
    videoRef,
    manifestUrl,
    videoUid,
    signedToken,
    autoplay,
    onError,
  });

  // 2. Inisialisasi Hook Kontrol Interaksi Pemutar (timer 3.5 detik desktop & tap YouTube-style mobile)
  const {
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    isFullscreen,
    showControls,
    togglePlay,
    seekRelative,
    seekTo,
    toggleMute,
    changeVolume,
    toggleFullscreen,
    resetHideTimer,
    handleScreenTap,
    seekFeedback,
  } = usePlayerControls({
    videoRef,
    containerRef,
  });

  /**
   * Memicu inisialisasi ulang penuh pemutar video dengan menaikkan nilai retryKey.
   */
  const handleRetry = useCallback(() => {
    setRetryKey((prev) => prev + 1);
  }, []);

  return (
    // Kontainer utama pemutar video yang memantau pergerakan kursor untuk menampilkan kembali kontrol
    <div
      key={retryKey}
      ref={containerRef}
      onMouseMove={resetHideTimer}
      className={`group relative flex w-full select-none items-center justify-center overflow-hidden bg-black ${className} ${
        isFullscreen || isVoD
          ? '!aspect-auto h-full w-full rounded-none'
          : 'aspect-video rounded-xl'
      }`}
    >
      {/* Elemen Native HTML5 Video yang dikendalikan langsung oleh Shaka Player */}
      <video ref={videoRef} className="h-full w-full cursor-pointer object-contain" playsInline />

      {/* Layer Tap Layar (YouTube Mobile UX: Tap sekali tampil lengkap, tap lagi langsung hilang) */}
      <div
        className="absolute inset-0 z-10 cursor-pointer"
        onClick={handleScreenTap}
        aria-hidden="true"
      />

      {/* Pojok Kiri Atas: Tombol Kembali + Garis Aksen Biru + Judul Film */}
      <SinemusPlayerHeader title={title} onBack={onBack} showControls={showControls} />

      {/* Pojok Kanan Atas: Badge Tambahan (misalnya Countdown Sisa Waktu Sewa) */}
      {topRightBadge && (
        <div
          className={`pointer-events-auto absolute right-4 top-4 z-30 transition-opacity duration-300 md:right-6 md:top-6 ${
            showControls ? 'opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {topRightBadge}
        </div>
      )}

      {/* Watermark Anti-Piracy Dinamis yang melekat pada video VoD */}
      {watermarkText && (
        <div className="backdrop-blur-xs pointer-events-none absolute bottom-14 right-4 z-20 select-none font-mono text-[10px] font-bold uppercase tracking-widest text-white/20 sm:text-xs">
          {watermarkText} • SINEMUS ID
        </div>
      )}

      {/* Kontrol Cepat di Tengah Layar (Play/Pause, Mundur 10s, Maju 10s) */}
      <SinemusCenterControls
        isPlaying={isPlaying}
        showControls={showControls}
        onTogglePlay={togglePlay}
        onSeekRelative={seekRelative}
        onInteraction={resetHideTimer}
      />

      {/* Indikator Animasi Bayangan Maju / Mundur Detik (YouTube Ripple Feedback) */}
      <SinemusSeekIndicator seekFeedback={seekFeedback} />

      {/* Overlay Status Buffering & Layar Penanganan Error */}
      <SinemusPlayerOverlay
        isBuffering={isBuffering}
        errorMessage={errorMessage}
        onRetry={handleRetry}
      />

      {/* Bilah Kontrol Bawah (Progress Scrubber, Volume, Waktu, Resolusi, dan Fullscreen) */}
      <SinemusPlayerControls
        isPlaying={isPlaying}
        currentTime={currentTime}
        duration={duration}
        volume={volume}
        isMuted={isMuted}
        isFullscreen={isFullscreen}
        showControls={showControls}
        tracks={tracks}
        selectedTrackId={selectedTrackId}
        onTogglePlay={togglePlay}
        onSeekRelative={seekRelative}
        onSeekTo={seekTo}
        onToggleMute={toggleMute}
        onChangeVolume={changeVolume}
        onToggleFullscreen={toggleFullscreen}
        onChangeResolution={changeResolution}
        onInteraction={resetHideTimer}
      />
    </div>
  );
};
