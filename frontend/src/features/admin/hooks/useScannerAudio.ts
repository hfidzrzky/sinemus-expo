/**
 * Custom headless hook untuk mengelola umpan balik audio dan haptik pada Mobile QR Gate Scanner.
 * Mendukung mode suara AI + efek suara (SFX), SFX saja, atau hening (muted),
 * lengkap dengan preload aset MP3, Web Audio synthesizer instan, dan fallback Web Speech API.
 */

// Impor hooks React untuk state mode audio, efek lifecycle, ref AudioContext/buffer, dan memoized callbacks
import { useState, useEffect, useRef, useCallback } from 'react';

/** Mode umpan balik audio scanner yang dapat dipilih operator. */
export type ScannerAudioMode = 'voice_and_sfx' | 'sfx_only' | 'muted';

/** Jenis kejadian hasil pemindaian tiket yang memicu umpan balik audio/getar. */
export type ScannerAudioEvent = 'success' | 'duplicate' | 'wrong_session' | 'not_open' | 'invalid';

/** Nilai kembalian state dan fungsi kontrol audio dari hook useScannerAudio. */
export interface UseScannerAudioReturn {
  audioMode: ScannerAudioMode;
  setAudioMode: (mode: ScannerAudioMode) => void;
  cycleAudioMode: () => void;
  unlockAudio: () => void;
  playFeedback: (event: ScannerAudioEvent) => void;
}

/** Kunci penyimpanan lokal untuk mempertahankan preferensi mode audio scanner. */
const STORAGE_KEY = 'sinemus_scanner_audio_mode';

/** Pemetaan jenis event pemindaian ke path file audio suara AI (.mp3). */
const AUDIO_ASSET_MAP: Record<ScannerAudioEvent, string> = {
  success: '/audio/scanner/success.mp3',
  duplicate: '/audio/scanner/duplicate.mp3',
  wrong_session: '/audio/scanner/wrong-session.mp3',
  not_open: '/audio/scanner/not-open.mp3',
  invalid: '/audio/scanner/invalid.mp3',
};

/** Pemetaan kalimat teks Bahasa Indonesia untuk fallback Web Speech API jika buffer MP3 belum tersedia. */
const FALLBACK_SPEECH_MAP: Record<ScannerAudioEvent, string> = {
  success: 'Terima kasih, silakan masuk.',
  duplicate: 'Peringatan, tiket sudah digunakan.',
  wrong_session: 'Sesi atau studio berbeda.',
  not_open: 'Gate belum dibuka.',
  invalid: 'Maaf, tiket tidak valid.',
};

/** Pemetaan pola getar perangkat (dalam milidetik) untuk umpan balik haptik setiap event scan. */
const VIBRATION_MAP: Record<ScannerAudioEvent, number | number[]> = {
  success: 80,
  duplicate: [150, 80, 250],
  wrong_session: [120, 60, 120],
  not_open: [100, 50, 100],
  invalid: [200, 100, 200],
};

/** Membaca preferensi mode audio awal dari localStorage browser dengan fallback aman. */
function getInitialAudioMode(): ScannerAudioMode {
  if (typeof window === 'undefined') return 'voice_and_sfx';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === 'voice_and_sfx' || saved === 'sfx_only' || saved === 'muted') {
      return saved;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'voice_and_sfx';
}

/** Mengambil konstruktor Web AudioContext standar atau versi prefix webkit pada browser lama. */
function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  return (
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext ||
    null
  );
}

/**
 * Headless hook pengelola umpan balik audio Gate Scanner (Hybrid Two-Layer Feedback):
 * - Layer 1: Instant Web Audio SFX (< 200ms) dengan single reusable AudioContext
 * - Layer 2: Preloaded AI Voice MP3 (id-ID-GadisNeural) dengan anti-overlap cancellation
 * - Fallback: Web Speech API (id-ID) + Haptic vibration
 */
export function useScannerAudio(): UseScannerAudioReturn {
  // State mode audio aktif yang tersinkron dengan localStorage
  const [audioMode, setAudioModeState] = useState<ScannerAudioMode>(getInitialAudioMode);

  // Referensi AudioContext tunggal, cache AudioBuffer MP3, sumber suara aktif, timer jeda, dan status preload
  const audioCtxRef = useRef<AudioContext | null>(null);
  const buffersRef = useRef<Map<ScannerAudioEvent, AudioBuffer>>(new Map());
  const activeVoiceSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const voiceDelayTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPreloadingRef = useRef(false);

  // Mengambil AudioContext yang aktif atau membuat instance baru jika belum ada
  const getOrCreateContext = useCallback((): AudioContext | null => {
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      return audioCtxRef.current;
    }
    const AudioCtx = getAudioContextConstructor();
    if (!AudioCtx) return null;
    try {
      audioCtxRef.current = new AudioCtx();
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  // Mengunduh dan mendekode seluruh file audio suara AI ke memori lebih awal agar pemutaran bebas latensi
  const preloadVoiceAssets = useCallback(async () => {
    if (isPreloadingRef.current) return;
    const ctx = getOrCreateContext();
    if (!ctx) return;

    isPreloadingRef.current = true;
    const entries = Object.entries(AUDIO_ASSET_MAP) as [ScannerAudioEvent, string][];

    await Promise.allSettled(
      entries.map(async ([eventKey, url]) => {
        if (buffersRef.current.has(eventKey)) return;
        const response = await fetch(url);
        if (!response.ok) return;
        const arrayBuffer = await response.arrayBuffer();
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        buffersRef.current.set(eventKey, audioBuffer);
      })
    );
  }, [getOrCreateContext]);

  // Efek inisialisasi preload aset audio saat mount dan pembersihan AudioContext/speech saat unmount
  useEffect(() => {
    void preloadVoiceAssets();

    return () => {
      if (voiceDelayTimerRef.current) {
        clearTimeout(voiceDelayTimerRef.current);
      }
      if (activeVoiceSourceRef.current) {
        try {
          activeVoiceSourceRef.current.stop();
        } catch {
          // Ignore if already stopped
        }
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [preloadVoiceAssets]);

  // Mengatur mode audio secara eksplisit dan menyimpannya ke localStorage
  const setAudioMode = useCallback((mode: ScannerAudioMode) => {
    setAudioModeState(mode);
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  // Memutar pilihan mode audio secara berurutan: voice_and_sfx -> sfx_only -> muted
  const cycleAudioMode = useCallback(() => {
    setAudioModeState((prev) => {
      const next: ScannerAudioMode =
        prev === 'voice_and_sfx' ? 'sfx_only' : prev === 'sfx_only' ? 'muted' : 'voice_and_sfx';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
      return next;
    });
  }, []);

  // Membuka kunci AudioContext browser yang berstatus suspended akibat kebijakan autoplay setelah interaksi user
  const unlockAudio = useCallback(() => {
    const ctx = getOrCreateContext();
    if (ctx && ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    void preloadVoiceAssets();
  }, [getOrCreateContext, preloadVoiceAssets]);

  // Menghentikan suara AI atau speech synthesis yang masih diputar agar tidak bertumpuk dengan scan baru
  const cancelActiveVoice = useCallback(() => {
    if (voiceDelayTimerRef.current) {
      clearTimeout(voiceDelayTimerRef.current);
      voiceDelayTimerRef.current = null;
    }
    if (activeVoiceSourceRef.current) {
      try {
        activeVoiceSourceRef.current.stop();
      } catch {
        // Ignore if already stopped
      }
      activeVoiceSourceRef.current = null;
    }
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  // Mensintesis nada SFX instan menggunakan oscillator Web Audio sesuai jenis status hasil scan
  const playSfx = useCallback((ctx: AudioContext, event: ScannerAudioEvent) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);

    const now = ctx.currentTime;

    if (event === 'success') {
      // Bright ascending chime (880Hz -> 1320Hz)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, now);
      osc.frequency.setValueAtTime(1320, now + 0.08);
      gain.gain.setValueAtTime(0.25, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.22);
      osc.start(now);
      osc.stop(now + 0.22);
    } else if (event === 'duplicate') {
      // Double warning buzz (320Hz -> 280Hz)
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.setValueAtTime(280, now + 0.14);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.34);
      osc.start(now);
      osc.stop(now + 0.34);
    } else if (event === 'wrong_session') {
      // Mid-tone attention double-ping (520Hz -> 420Hz)
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.setValueAtTime(420, now + 0.1);
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.26);
      osc.start(now);
      osc.stop(now + 0.26);
    } else if (event === 'not_open') {
      // Soft descending notice (440Hz -> 330Hz)
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.setValueAtTime(330, now + 0.09);
      gain.gain.setValueAtTime(0.24, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.24);
      osc.start(now);
      osc.stop(now + 0.24);
    } else {
      // Low error tone (220Hz -> 160Hz)
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.setValueAtTime(160, now + 0.1);
      gain.gain.setValueAtTime(0.3, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);
      osc.start(now);
      osc.stop(now + 0.28);
    }
  }, []);

  // Memutar pengumuman suara menggunakan Web Speech API browser sebagai cadangan
  const speakFallback = useCallback((event: ScannerAudioEvent) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const utterance = new SpeechSynthesisUtterance(FALLBACK_SPEECH_MAP[event]);
      utterance.lang = 'id-ID';
      utterance.rate = 1.05;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors
    }
  }, []);

  // Memutar AudioBuffer suara AI yang sudah di-preload, atau fallback ke speech synthesis jika gagal
  const playVoice = useCallback(
    (ctx: AudioContext, event: ScannerAudioEvent) => {
      const buffer = buffersRef.current.get(event);
      if (!buffer) {
        speakFallback(event);
        return;
      }

      try {
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(ctx.destination);
        source.onended = () => {
          if (activeVoiceSourceRef.current === source) {
            activeVoiceSourceRef.current = null;
          }
        };
        activeVoiceSourceRef.current = source;
        source.start(0);
      } catch {
        speakFallback(event);
      }
    },
    [speakFallback]
  );

  // Memicu umpan balik haptik getar, nada SFX, dan suara AI sesuai event scan serta mode audio aktif
  const playFeedback = useCallback(
    (event: ScannerAudioEvent) => {
      // Haptic feedback selalu aktif sebagai tactile cue
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(VIBRATION_MAP[event]);
        } catch {
          // Ignore vibration errors
        }
      }

      if (audioMode === 'muted') return;

      cancelActiveVoice();

      const ctx = getOrCreateContext();
      if (!ctx) {
        if (audioMode === 'voice_and_sfx') {
          speakFallback(event);
        }
        return;
      }

      if (ctx.state === 'suspended') {
        void ctx.resume().catch(() => {});
      }

      try {
        playSfx(ctx, event);
      } catch {
        // Ignore SFX playback error
      }

      if (audioMode === 'voice_and_sfx') {
        // Beri jeda singkat 120ms agar earcon chime tidak menutupi awal suara AI
        voiceDelayTimerRef.current = setTimeout(() => {
          voiceDelayTimerRef.current = null;
          playVoice(ctx, event);
        }, 120);
      }
    },
    [audioMode, cancelActiveVoice, getOrCreateContext, playSfx, playVoice, speakFallback]
  );

  // Kembalikan state mode audio beserta fungsi kontrol dan pemutar feedback
  return {
    audioMode,
    setAudioMode,
    cycleAudioMode,
    unlockAudio,
    playFeedback,
  };
}
