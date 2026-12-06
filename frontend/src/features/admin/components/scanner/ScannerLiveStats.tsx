/**
 * Komponen kartu statistik kehadiran langsung (live stats) untuk sesi gerbang penayangan yang sedang dipindai.
 */

// Pustaka inti React
import React from 'react';
// Ikon Lucide untuk kalender, lokasi venue, jam tayang, tombol ganti sesi, dan lencana Strict Gate
import { Calendar, MapPin, Clock, ArrowRightLeft, ShieldCheck } from 'lucide-react';
// Tipe status gerbang pemindai tiket
import type { ScannerGateStatus } from '../../types';

/**
 * Properti komponen ScannerLiveStats.
 */
export interface ScannerLiveStatsProps {
  /** Judul acara atau film yang sedang dipindai. */
  eventTitle: string;
  /** Jumlah penonton yang sudah berhasil melakukan check-in. */
  checkedInCount: number;
  /** Total tiket yang terjual untuk sesi ini. */
  ticketsSold: number;
  /** Kapasitas kursi maksimal pada studio/venue sesi ini. */
  totalCapacity: number;
  /** Nama studio tempat penayangan (default: Studio Utama). */
  studioName?: string;
  /** Nama lokasi venue atau bioskop. */
  venueName?: string;
  /** Waktu jadwal penayangan dalam format ISO-8601. */
  showTime?: string;
  /** Status pembukaan gerbang saat ini. */
  gateStatus?: ScannerGateStatus;
  /** Menandakan apakah mode validasi Strict Gate aktif. */
  isStrictGate?: boolean;
  /** Callback untuk membuka pemilih pergantian sesi gerbang. */
  onOpenSessionPicker: () => void;
}

// Helper memformat string tanggal ISO menjadi jam WIB dan tanggal singkat lokal Indonesia
const formatWibDateTime = (isoString?: string): { time: string; date: string } => {
  if (!isoString) return { time: '', date: '' };
  try {
    const d = new Date(isoString);
    const time =
      d.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
      }) + ' WIB';
    const date = d.toLocaleDateString('id-ID', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
    return { time, date };
  } catch {
    return { time: isoString, date: '' };
  }
};

/**
 * Kartu statistik real-time sesi gerbang aktif beserta progres kehadiran penonton dan tombol ganti sesi.
 */
export function ScannerLiveStats({
  eventTitle,
  checkedInCount,
  ticketsSold,
  totalCapacity,
  studioName = 'Studio Utama',
  venueName,
  showTime,
  gateStatus = 'open_now',
  isStrictGate = true,
  onOpenSessionPicker,
}: ScannerLiveStatsProps): React.JSX.Element {
  // Persentase kehadiran dihitung dari jumlah check-in dibanding total tiket terjual (maks 100%)
  const percentage =
    ticketsSold > 0 ? Math.min(100, Math.round((checkedInCount / ticketsSold) * 100)) : 0;
  // Jumlah pemegang tiket yang belum melakukan check-in
  const pendingCount = Math.max(0, ticketsSold - checkedInCount);
  // Format terpisah jam dan tanggal penayangan
  const { time: timeStr, date: dateStr } = formatWibDateTime(showTime);

  // Merender kartu statistik sesi aktif
  return (
    <div className="mx-auto w-full max-w-sm rounded-2xl border border-neutral-800 bg-vercel-card p-4 transition-all">
      {/* Bagian header informasi sesi aktif dan tombol ganti sesi */}
      <div className="flex items-start justify-between gap-2 border-b border-neutral-800/80 pb-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {isStrictGate && (
              <span className="inline-flex items-center gap-1 rounded-md border border-[#0040C1] bg-[#0066FF]/10 px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-blue-400">
                <ShieldCheck className="h-2.5 w-2.5" />
                <span>Strict Gate</span>
              </span>
            )}
            <span className="inline-flex items-center gap-1 rounded-md border border-neutral-800 bg-vercel-elevated px-1.5 py-0.5 font-mono text-[9px] font-medium text-neutral-300">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  gateStatus === 'open_now'
                    ? 'animate-pulse bg-emerald-400'
                    : gateStatus === 'closing_soon'
                      ? 'bg-amber-400'
                      : 'bg-neutral-400'
                }`}
              />
              <span className="uppercase">
                {gateStatus === 'open_now'
                  ? 'LIVE'
                  : gateStatus === 'closing_soon'
                    ? 'TUTUP SEGERA'
                    : 'SEGERA'}
              </span>
            </span>
            <span className="truncate text-xs font-bold text-white">{eventTitle}</span>
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-neutral-400">
            {venueName && (
              <span className="flex items-center gap-1">
                <MapPin className="h-3 w-3 shrink-0 text-neutral-400" />
                <span className="truncate">{venueName}</span>
              </span>
            )}
            <span className="font-medium text-neutral-300">{studioName}</span>
          </div>

          {showTime && (
            <div className="mt-1 flex items-center gap-2 font-mono text-[11px] text-neutral-400">
              <span className="flex items-center gap-1 font-semibold text-white">
                <Clock className="h-3 w-3 text-neutral-400" />
                <span>{timeStr}</span>
              </span>
              <span>·</span>
              <span className="flex items-center gap-1 text-neutral-400">
                <Calendar className="h-3 w-3 text-neutral-400" />
                <span>{dateStr}</span>
              </span>
            </div>
          )}
        </div>

        {/* Tombol untuk mengganti sesi gerbang penayangan */}
        <button
          type="button"
          onClick={onOpenSessionPicker}
          className="flex shrink-0 items-center gap-1.5 rounded-xl border border-neutral-800 bg-vercel-elevated px-2.5 py-1.5 text-[11px] font-medium text-neutral-300 transition hover:border-neutral-700 hover:bg-vercel-overlay hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] active:scale-95"
          title="Ganti Sesi Screening Yang Dijaga"
        >
          <ArrowRightLeft className="h-3 w-3 text-neutral-400" />
          <span>Ganti</span>
        </button>
      </div>

      {/* Bagian progres kehadiran penonton secara real-time beserta 3 metrik utama */}
      <div className="mt-3">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[11px] font-medium text-neutral-400">Kehadiran Penonton</span>
          <span className="font-mono text-xs font-bold tabular-nums text-white">{percentage}%</span>
        </div>

        {/* Minimalist Progress Bar */}
        <div className="relative mt-2 h-2 w-full overflow-hidden rounded-full bg-vercel-elevated">
          <div
            className={`h-full rounded-full transition-all duration-300 ${
              percentage >= 100 ? 'bg-emerald-500' : 'bg-[#0066FF]'
            }`}
            style={{ width: `${percentage}%` }}
          />
        </div>

        {/* Counter Summary (3-Metrik SSOT) */}
        <div className="mt-2 flex items-center justify-between font-mono text-[11px] tabular-nums text-neutral-400">
          <span>
            <strong className="font-bold text-white">{checkedInCount}</strong>
            <span className="text-neutral-500">/{ticketsSold}</span> masuk
          </span>
          <span>
            <strong className="text-amber-400">{pendingCount}</strong> belum hadir
          </span>
          <span className="text-[10px] text-neutral-500">Kapasitas {totalCapacity}</span>
        </div>
      </div>
    </div>
  );
}
