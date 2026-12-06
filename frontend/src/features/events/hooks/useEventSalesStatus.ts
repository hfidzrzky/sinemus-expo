/**
 * Berkas utilitas dan custom hook headless untuk menentukan fase siklus penjualan tiket acara
 * berdasarkan waktu server (SSOT) atau waktu berjalan dengan pembaruan berkala.
 */

// Impor React hooks untuk manajemen state, efek timer, memoization, dan referensi offset waktu server
import { useState, useEffect, useMemo, useRef } from 'react';

// Tipe fase status siklus penjualan tiket acara
export type EventSalesPhase = 'unconfigured' | 'upcoming' | 'live' | 'ended' | 'concluded';

// Antarmuka lengkap informasi status penjualan tiket beserta token tampilan badge dan tombol aksi (CTA)
export interface EventSalesStatusInfo {
  phase: EventSalesPhase;
  isUpcoming: boolean;
  isLive: boolean;
  isEnded: boolean;
  isConcluded: boolean;
  canBook: boolean;
  cta: string;
  label: string;
  shortLabel: string;
  badgeStyle: string;
  dotColor: string;
  textColor: string;
}

/**
 * Pure calculation function for Event Sales Lifecycle Status (SSOT)
 * Menghitung fase penjualan tiket secara murni berdasarkan timestamp mulai, selesai, penutupan acara, dan waktu saat ini.
 */
export function calculateEventSalesStatus(
  salesStartAt?: string | null,
  salesEndAt?: string | null,
  currentTimeMs?: number,
  eventConcludesAt?: string | null
): EventSalesStatusInfo {
  // Gunakan waktu parameter atau fallback ke waktu lokal saat ini dalam milidetik
  const now = currentTimeMs ?? Date.now();

  // 1. Cek apakah acara sudah selesai sepenuhnya (Concluded / Auto-Draft)
  if (eventConcludesAt) {
    const concludesMs = new Date(eventConcludesAt).getTime();
    if (!isNaN(concludesMs) && now >= concludesMs) {
      return {
        phase: 'concluded',
        isUpcoming: false,
        isLive: false,
        isEnded: true,
        isConcluded: true,
        canBook: false,
        cta: 'SELESAI',
        label: 'Penayangan Selesai (Draf)',
        shortLabel: 'Selesai',
        badgeStyle: 'border-neutral-800 bg-neutral-900/60 text-neutral-400',
        dotColor: 'bg-neutral-500',
        textColor: 'text-neutral-500',
      };
    }
  }

  // 2. Jika tidak ada sales_start_at & sales_end_at, default aktif
  if (!salesStartAt && !salesEndAt) {
    return {
      phase: 'live',
      isUpcoming: false,
      isLive: true,
      isEnded: false,
      isConcluded: false,
      canBook: true,
      cta: 'PILIH KURSI',
      label: 'Tiket Tersedia',
      shortLabel: 'Tersedia',
      badgeStyle: 'border-emerald-500/30 bg-emerald-950/40 text-emerald-400',
      dotColor: 'bg-emerald-400',
      textColor: 'text-emerald-400',
    };
  }

  // Konversi batas waktu mulai dan berakhir penjualan menjadi timestamp milidetik
  const startMs = salesStartAt ? new Date(salesStartAt).getTime() : null;
  const endMs = salesEndAt ? new Date(salesEndAt).getTime() : null;

  // 3. Fase Upcoming: Waktu sekarang belum mencapai sales_start_at
  if (startMs && !isNaN(startMs) && now < startMs) {
    const startDate = new Date(salesStartAt!);
    // Format tanggal pembukaan ke zona waktu WIB (Asia/Jakarta)
    const dateFormatted = startDate.toLocaleDateString('id-ID', {
      timeZone: 'Asia/Jakarta',
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });

    return {
      phase: 'upcoming',
      isUpcoming: true,
      isLive: false,
      isEnded: false,
      isConcluded: false,
      canBook: false,
      cta: 'SEGERA DIBUKA',
      label: `Buka ${dateFormatted} WIB`,
      shortLabel: 'Segera Buka',
      badgeStyle: 'border-blue-500/30 bg-blue-950/40 text-blue-400',
      dotColor: 'bg-sinemus-blue',
      textColor: 'text-sinemus-blue-light',
    };
  }

  // 4. Fase Ended: Waktu sekarang telah melewati sales_end_at
  if (endMs && !isNaN(endMs) && now > endMs) {
    return {
      phase: 'ended',
      isUpcoming: false,
      isLive: false,
      isEnded: true,
      isConcluded: false,
      canBook: false,
      cta: 'TIKET DITUTUP',
      label: 'Penjualan Ditutup',
      shortLabel: 'Ditutup',
      badgeStyle: 'border-neutral-700 bg-neutral-900/70 text-neutral-400',
      dotColor: 'bg-neutral-500',
      textColor: 'text-neutral-400',
    };
  }

  // 5. Fase Live: Penjualan tiket sedang berlangsung aktif
  // Format tanggal penutupan penjualan ke zona waktu WIB jika tersedia
  const endFormatted = salesEndAt
    ? new Date(salesEndAt).toLocaleDateString('id-ID', {
        timeZone: 'Asia/Jakarta',
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })
    : null;

  return {
    phase: 'live',
    isUpcoming: false,
    isLive: true,
    isEnded: false,
    isConcluded: false,
    canBook: true,
    cta: 'PILIH KURSI',
    label: endFormatted ? `Tiket Buka s/d ${endFormatted} WIB` : 'Tiket Tersedia',
    shortLabel: 'Tersedia',
    badgeStyle: 'border-emerald-500/30 bg-emerald-950/40 text-emerald-400',
    dotColor: 'bg-emerald-400',
    textColor: 'text-emerald-400',
  };
}

/**
 * Headless hook untuk status real-time siklus penjualan tiket.
 * Melakukan auto-refresh status setiap 30 detik untuk akurasi UI penonton.
 */
export function useEventSalesStatus(
  salesStartAt?: string | null,
  salesEndAt?: string | null,
  eventConcludesAt?: string | null,
  serverTimeIso?: string | null
): EventSalesStatusInfo {
  // Ref untuk menyimpan selisih (offset) waktu server terhadap jam perangkat klien
  const serverOffsetRef = useRef<number>(0);
  // State waktu saat ini dalam milidetik untuk memicu kalkulasi ulang status secara berkala
  const [currentTimeMs, setCurrentTimeMs] = useState<number>(() => Date.now());

  // Efek untuk menyinkronkan offset waktu server dan menjadwalkan interval pembaruan 30 detik
  useEffect(() => {
    if (serverTimeIso) {
      const serverMs = new Date(serverTimeIso).getTime();
      serverOffsetRef.current = Number.isNaN(serverMs) ? 0 : serverMs - Date.now();
    } else {
      serverOffsetRef.current = 0;
    }

    // Sinkronkan waktu segera setelah efek dijalankan di event loop berikutnya
    const syncId = window.setTimeout(() => {
      setCurrentTimeMs(Date.now() + serverOffsetRef.current);
    }, 0);

    // Perbarui waktu acuan setiap 30 detik agar transisi fase penjualan tetap akurat
    const timer = window.setInterval(() => {
      setCurrentTimeMs(Date.now() + serverOffsetRef.current);
    }, 30000);

    // Bersihkan timeout dan interval saat komponen unmount atau serverTimeIso berubah
    return () => {
      window.clearTimeout(syncId);
      window.clearInterval(timer);
    };
  }, [serverTimeIso]);

  // Hitung dan memoize objek status penjualan agar tidak melakukan komputasi ulang yang tidak perlu
  return useMemo(() => {
    return calculateEventSalesStatus(salesStartAt, salesEndAt, currentTimeMs, eventConcludesAt);
  }, [salesStartAt, salesEndAt, currentTimeMs, eventConcludesAt]);
}
