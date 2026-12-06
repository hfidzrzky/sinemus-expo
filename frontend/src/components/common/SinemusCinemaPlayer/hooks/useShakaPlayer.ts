/**
 * @file useShakaPlayer.ts
 * Berkas ini mendefinisikan custom hook `useShakaPlayer` yang mengintegrasikan mesin Google Shaka Player
 * dengan manifest HLS (`.m3u8`) dari Cloudflare Stream. Menangani polyfill, ABR (Adaptive Bitrate),
 * pemilihan resolusi manual, buffering state, dan pembersihan instance saat unmount.
 */

// Mengimpor hook React untuk efek samping, referensi instance Shaka, state, dan memoize callback
import { useEffect, useRef, useState, useCallback } from 'react';
// Mengimpor pustaka Shaka Player untuk pemutaran streaming adaptif HLS/DASH
import shaka from 'shaka-player';
// Mengimpor tipe struktur track resolusi video
import type { ResolutionTrack } from '../types';

/**
 * Opsi konfigurasi untuk custom hook `useShakaPlayer`.
 */
export interface UseShakaPlayerOptions {
  /** Referensi elemen HTML5 <video> tempat Shaka Player menempel */
  videoRef: React.RefObject<HTMLVideoElement | null>;
  /** URL manifest HLS (.m3u8) langsung jika disediakan backend */
  manifestUrl?: string | null;
  /** UID video publik dari Cloudflare Stream */
  videoUid?: string | null;
  /** RS256 Signed JWT Token untuk video privat / VoD berbayar */
  signedToken?: string | null;
  /** Menentukan apakah pemutar otomatis memutar video setelah manifest siap */
  autoplay?: boolean;
  /** Callback opsional ketika terjadi kesalahan pemuatan atau pemutaran stream */
  onError?: (error: Error) => void;
}

/**
 * Custom hook untuk mengelola siklus hidup Shaka Player, resolusi manifest Cloudflare Stream, dan track kualitas video.
 */
export function useShakaPlayer({
  videoRef,
  manifestUrl,
  videoUid,
  signedToken,
  autoplay = true,
  onError,
}: UseShakaPlayerOptions) {
  // Referensi instance shaka.Player aktif
  const playerRef = useRef<shaka.Player | null>(null);
  // State penanda apakah player telah berhasil memuat manifest dan siap diputar
  const [isReady, setIsReady] = useState(false);
  // State penanda apakah pemutar sedang melakukan buffering data jaringan
  const [isBuffering, setIsBuffering] = useState(false);
  // State pesan error jika inisialisasi atau pemutaran stream gagal
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // State daftar varian track resolusi unik yang tersedia pada stream
  const [tracks, setTracks] = useState<ResolutionTrack[]>([]);
  // State ID track resolusi yang dipilih pengguna ('auto' untuk mode ABR otomatis)
  const [selectedTrackId, setSelectedTrackId] = useState<number | 'auto'>('auto');

  /**
   * Menentukan URL manifest HLS Cloudflare Stream berdasarkan urutan prioritas (Signed Token > Manifest URL > Video UID).
   */
  const resolveManifestUrl = useCallback((): string | null => {
    // 1. Jika ada signed token resmi dari backend, ini prioritas nomor 1
    if (signedToken && signedToken.trim()) {
      return `https://videodelivery.net/${signedToken.trim()}/manifest/video.m3u8`;
    }

    // 2. Jika manifestUrl sudah disediakan langsung
    if (manifestUrl && manifestUrl.trim()) {
      return manifestUrl.trim();
    }

    // 3. Fallback ke raw video UID jika tidak memerlukan token
    if (videoUid && videoUid.trim()) {
      return `https://videodelivery.net/${videoUid.trim()}/manifest/video.m3u8`;
    }

    return null;
  }, [manifestUrl, videoUid, signedToken]);

  /**
   * Mengekstrak, menyaring duplikasi tinggi piksel, dan mengurutkan daftar varian track resolusi dari Shaka Player.
   */
  const updateTracks = useCallback((player: shaka.Player) => {
    try {
      const variantTracks = player.getVariantTracks();
      const uniqueHeights = new Map<number, shaka.extern.Track>();

      // Simpan hanya varian dengan bandwidth tertinggi untuk setiap resolusi tinggi (height) yang sama
      for (const t of variantTracks) {
        if (
          t.height &&
          (!uniqueHeights.has(t.height) ||
            (t.bandwidth || 0) > (uniqueHeights.get(t.height)?.bandwidth || 0))
        ) {
          uniqueHeights.set(t.height, t);
        }
      }

      // Format ulang menjadi array ResolutionTrack terurut dari resolusi tertinggi ke terendah
      const formatted: ResolutionTrack[] = Array.from(uniqueHeights.values())
        .sort((a, b) => (b.height || 0) - (a.height || 0))
        .map((t) => ({
          id: t.id,
          height: t.height || 0,
          width: t.width || 0,
          bandwidth: t.bandwidth || 0,
          label: `${t.height}p`,
          active: t.active,
        }));

      setTracks(formatted);
    } catch {
      // Abaikan galat ekstraksi track secara diam-diam
    }
  }, []);

  /**
   * Mengubah kualitas resolusi video ke mode otomatis (ABR) atau track resolusi tertentu secara manual.
   */
  const changeResolution = useCallback(
    (trackId: number | 'auto') => {
      const player = playerRef.current;
      if (!player) return;

      if (trackId === 'auto') {
        player.configure({ abr: { enabled: true } });
        setSelectedTrackId('auto');
      } else {
        player.configure({ abr: { enabled: false } });
        const allTracks = player.getVariantTracks();
        const selected = allTracks.find((t: shaka.extern.Track) => t.id === trackId);
        if (selected) {
          player.selectVariantTrack(selected, true);
          setSelectedTrackId(trackId);
        }
      }
      updateTracks(player);
    },
    [updateTracks]
  );

  // Efek utama untuk memasang polyfill, mengonfigurasi Shaka Player, mendaftarkan listener, dan memuat manifest video
  useEffect(() => {
    let isCancelled = false;

    // 1. Install polyfill Shaka Player untuk kompatibilitas MSE & EME lintas peramban
    shaka.polyfill.installAll();

    const videoElement = videoRef.current;
    if (!videoElement) return;

    const player = new shaka.Player();
    playerRef.current = player;

    // 2. Konfigurasi performa streaming, ABR, dan toleransi retry jaringan
    player.configure({
      streaming: {
        bufferingGoal: 30,
        rebufferingGoal: 2,
        bufferBehind: 15,
        retryParameters: {
          maxAttempts: 3,
          baseDelay: 1000,
          backoffFactor: 2,
          fuzzFactor: 0.5,
          timeout: 10000,
        },
      },
      abr: {
        enabled: true,
      },
    });

    // Handler event status buffering dari Shaka Player
    const onBuffering = (event: Event) => {
      const isBuf = Boolean((event as unknown as { buffering?: boolean }).buffering);
      setIsBuffering(isBuf);
    };

    // Handler event ketika ABR berpindah track resolusi secara otomatis
    const onAdaptation = () => {
      updateTracks(player);
    };

    // Handler event ketika daftar track manifest diperbarui
    const onTracksChanged = () => {
      updateTracks(player);
    };

    // Handler event error runtime dari Shaka Player
    const onPlayerError = (event: Event) => {
      const shakaErr = (event as unknown as { detail?: { code?: number; message?: string } })
        ?.detail;
      console.error('[SinemusCinemaPlayer] Shaka runtime event error:', shakaErr);
      const err = new Error(shakaErr?.message || 'Terjadi kendala pemutaran streaming');
      setErrorMessage(err.message);
      onError?.(err);
    };

    player.addEventListener('buffering', onBuffering);
    player.addEventListener('adaptation', onAdaptation);
    player.addEventListener('trackschanged', onTracksChanged);
    player.addEventListener('error', onPlayerError);

    /**
     * Inisialisasi asinkron Shaka Player: wajib melakukan attach ke elemen video sebelum memuat manifest.
     */
    async function initAndLoadPlayer() {
      try {
        if (!shaka.Player.isBrowserSupported()) {
          throw new Error('Browser tidak mendukung HTML5 Shaka Player streaming');
        }

        const activeVideo = videoRef.current;
        if (!activeVideo) return;

        await player.attach(activeVideo);
        if (isCancelled) return;

        const targetUrl = resolveManifestUrl();
        console.log('[SinemusCinemaPlayer] Successfully attached. Loading manifest:', targetUrl);

        if (!targetUrl) {
          throw new Error('URL manifest video tidak ditemukan');
        }

        await player.load(targetUrl);
        if (isCancelled) return;

        setIsReady(true);
        setErrorMessage(null);
        updateTracks(player);

        if (autoplay) {
          try {
            await activeVideo.play();
          } catch {
            // Kebijakan autoplay fallback: mulai dalam kondisi bisu jika audio diblokir browser
            activeVideo.muted = true;
            await activeVideo.play().catch(() => {});
          }
        }
      } catch (error: unknown) {
        if (isCancelled) return;
        console.error('[SinemusCinemaPlayer] Player initialization/load error:', error);

        const shakaErr = error as { code?: number; category?: number; message?: string };
        const displayMsg =
          shakaErr?.message ||
          (error instanceof Error ? error.message : 'Gagal memuat manifest video Cloudflare');

        setErrorMessage(displayMsg);
        onError?.(error instanceof Error ? error : new Error(displayMsg));
      }
    }

    initAndLoadPlayer();

    // Pembersihan listener dan penghancuran instance Shaka Player saat komponen di-unmount
    return () => {
      isCancelled = true;
      player.removeEventListener('buffering', onBuffering);
      player.removeEventListener('adaptation', onAdaptation);
      player.removeEventListener('trackschanged', onTracksChanged);
      player.removeEventListener('error', onPlayerError);
      player.destroy().catch(() => {});
      playerRef.current = null;
    };
  }, [videoRef, resolveManifestUrl, autoplay, onError, updateTracks]);

  // Mengembalikan status pemutar dan aksi pengubah resolusi
  return {
    isReady,
    isBuffering,
    errorMessage,
    tracks,
    selectedTrackId,
    changeResolution,
  };
}
