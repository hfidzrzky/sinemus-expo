/**
 * Komponen kartu umpan balik hasil pemindaian QR e-tiket (Sukses, Salah Sesi, Tiket Duplikat, atau Tidak Valid).
 */

// Hook React untuk timer auto-dismiss saat pemindaian berhasil
import React, { useEffect } from 'react';
// Ikon Lucide untuk status berhasil, peringatan, gagal, reset, kursi, pembeli, tiket, dan pelanggaran sesi
import {
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RotateCcw,
  Armchair,
  User,
  Ticket,
  ShieldAlert,
} from 'lucide-react';
// Tipe objek hasil pemindaian dari modul scanner
import type { ScannerScanResult } from '../../types';

/**
 * Properti komponen ScannerResultCard.
 */
export interface ScannerResultCardProps {
  /** Objek hasil pemindaian QR terbaru; null atau berstatus idle menyembunyikan kartu. */
  result: ScannerScanResult | null;
  /** Callback untuk mereset hasil pemindaian dan mengaktifkan pemindaian berikutnya. */
  onReset: () => void;
  /** Durasi jeda sebelum kartu sukses otomatis ditutup (milidetik, default 2500ms). */
  autoDismissMs?: number; // default 2500ms
}

// Helper memformat timestamp ISO ke waktu WIB dengan detik
const formatWibTime = (isoString?: string): string => {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    return (
      d.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }) + ' WIB'
    );
  } catch {
    return isoString;
  }
};

/**
 * Pemetaan kode error API pemindai menjadi judul pesan yang mudah dibaca petugas gerbang.
 */
const INVALID_ERROR_TITLE_MAP: Record<string, string> = {
  CHECKIN_NOT_OPEN_YET: 'Gate Belum Dibuka',
  SESSION_EXPIRED: 'Sesi Telah Berakhir',
  TICKET_UNPAID: 'Tiket Belum Dibayar',
  EVENT_OR_SCHEDULE_INACTIVE: 'Sesi Nonaktif',
  TICKET_NOT_FOUND: 'QR Tidak Terdaftar',
  NETWORK_ERROR: 'Gangguan Koneksi',
  ERR_NETWORK: 'Gangguan Koneksi',
  ECONNABORTED: 'Koneksi Timeout',
};

// Mengembalikan judul kesalahan sesuai kode error atau fallback generik
const getInvalidResultTitle = (errorCode?: string): string => {
  if (!errorCode) return 'Validasi Gagal';
  return INVALID_ERROR_TITLE_MAP[errorCode] ?? 'Validasi Gagal';
};

/**
 * Kartu hasil verifikasi pemindaian e-tiket dengan tampilan berbeda sesuai status validasi.
 */
export function ScannerResultCard({
  result,
  onReset,
  autoDismissMs = 2500,
}: ScannerResultCardProps): React.JSX.Element | null {
  // Timer auto-dismiss khusus status 'success' agar antrean pintu masuk tetap lancar
  useEffect(() => {
    if (!result || result.status !== 'success') return;

    const timer = setTimeout(() => {
      onReset();
    }, autoDismissMs);

    return () => clearTimeout(timer);
  }, [result, onReset, autoDismissMs]);

  // Tidak merender apa pun bila belum ada hasil atau status masih idle
  if (!result || result.status === 'idle') return null;

  // 1. Kartu status SUCCESS (Check-in valid, mendukung tap/Enter untuk langsung lanjut)
  if (result.status === 'success' && result.ticket) {
    const t = result.ticket;
    return (
      <div
        role="button"
        tabIndex={0}
        onClick={onReset}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onReset();
          }
        }}
        className="mx-auto w-full max-w-sm cursor-pointer select-none rounded-2xl border border-emerald-500/40 bg-vercel-card/95 p-4 shadow-vercel-card backdrop-blur-md transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98]"
      >
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
              <CheckCircle2 className="h-4 w-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Check-in Berhasil
            </span>
          </div>
          <span className="font-mono text-[10px] text-neutral-400">
            {formatWibTime(t.scanned_at)}
          </span>
        </div>

        {/* Content Body */}
        <div className="mt-3 space-y-3 text-xs">
          <div>
            <span className="block truncate text-[11px] text-neutral-400">{t.event_title}</span>
            <div className="mt-0.5 flex items-center gap-1.5">
              <User className="h-4 w-4 text-neutral-400" />
              <span className="text-base font-bold tracking-tight text-white">{t.buyer_name}</span>
            </div>
            {(t.studio_name || t.show_time) && (
              <div className="mt-1 flex items-center gap-2 text-[11px] text-neutral-400">
                {t.studio_name && (
                  <span className="font-medium text-neutral-300">{t.studio_name}</span>
                )}
                {t.show_time && <span>· {formatWibTime(t.show_time)}</span>}
              </div>
            )}
          </div>

          {/* Seats Box */}
          <div className="rounded-xl border border-neutral-800 bg-neutral-900 p-2.5 text-center">
            <span className="mb-1.5 block font-mono text-[10px] uppercase text-neutral-400">
              {t.seat_codes && t.seat_codes.length > 0
                ? `${t.ticket_quantity} Kursi Terpilih`
                : `${t.ticket_quantity} Pax (General Admission)`}
            </span>
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              {t.seat_codes && t.seat_codes.length > 0 ? (
                t.seat_codes.map((seat) => (
                  <span
                    key={seat}
                    className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300"
                  >
                    <Armchair className="h-3 w-3 text-emerald-400" />
                    <span>{seat}</span>
                  </span>
                ))
              ) : (
                <span className="inline-flex items-center gap-1 rounded-md border border-neutral-700 bg-neutral-800 px-2.5 py-0.5 text-xs text-neutral-200">
                  <Ticket className="h-3 w-3 text-neutral-400" />
                  <span>Free Seating ({t.ticket_quantity} Pax)</span>
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 font-mono text-[10px] text-neutral-400">
            <span>{t.ticket_code}</span>
            <span className="font-sans font-semibold text-emerald-400">Silakan Masuk ➔</span>
          </div>

          {/* Auto-ready Progress Countdown Bar (Hardware-Accelerated CSS Animation) */}
          <div className="pt-1">
            <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-800">
              <div
                key={result.timestamp}
                className="h-full origin-left bg-emerald-500"
                style={{
                  animation: `scanner-countdown ${autoDismissMs}ms linear forwards`,
                }}
              />
            </div>
            <p className="mt-1 text-center text-[10px] text-neutral-400">
              Otomatis siap pindai berikutnya ·{' '}
              <strong className="text-white">Tap untuk lewati</strong>
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 2. Kartu status WRONG_SESSION (Pelanggaran Strict Gate — tiket milik sesi/studio lain)
  if (result.status === 'wrong_session') {
    const ws = result.wrongSessionInfo;
    return (
      <div className="mx-auto w-full max-w-sm rounded-2xl border border-amber-500/40 bg-vercel-card/95 p-4 shadow-vercel-card backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-400">
              <ShieldAlert className="h-4 w-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Sesi Tiket Berbeda
            </span>
          </div>
        </div>

        <div className="mt-3 space-y-3 text-xs">
          <p className="text-[11px] leading-relaxed text-neutral-300">{result.message}</p>

          {/* Comparison Card Box */}
          {ws?.actual_schedule && (
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-left">
              <span className="block font-mono text-[10px] font-semibold uppercase text-amber-400">
                Sesi Sebenarnya Pada Tiket Penonton:
              </span>
              <div className="mt-1 text-xs font-bold text-white">
                {ws.actual_schedule.event_title}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-neutral-300">
                <span className="font-semibold text-amber-300">
                  {ws.actual_schedule.studio_name}
                </span>
                {ws.actual_schedule.formatted_show_time && (
                  <span>· {ws.actual_schedule.formatted_show_time}</span>
                )}
              </div>
              <p className="mt-2 text-[10px] text-neutral-400">
                ➔ Arahkan penonton ke pintu masuk {ws.actual_schedule.studio_name}
              </p>
            </div>
          )}

          <div className="flex items-center justify-end pt-1">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-vercel-overlay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Pindai Tiket Berikutnya</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Kartu status DUPLICATE (Tiket sudah pernah di-check-in sebelumnya)
  if (result.status === 'duplicate') {
    const dup = result.duplicateInfo;
    return (
      <div className="mx-auto w-full max-w-sm rounded-2xl border border-rose-500/40 bg-vercel-card/95 p-4 shadow-vercel-card backdrop-blur-md">
        <div className="flex items-center justify-between border-b border-neutral-800 pb-2.5">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-500/20 text-rose-400">
              <XCircle className="h-4 w-4" />
            </span>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-400">
              Tiket Sudah Digunakan
            </span>
          </div>
        </div>

        <div className="mt-3 space-y-3 text-xs">
          <div className="rounded-xl border border-rose-500/20 bg-rose-500/5 p-3">
            <p className="text-[11px] font-medium leading-relaxed text-rose-200">
              {result.message}
            </p>
            {dup?.buyerName && (
              <div className="mt-2 border-t border-rose-500/20 pt-2 text-[11px] text-neutral-300">
                <span>Pemilik Terdaftar: </span>
                <strong className="text-white">{dup.buyerName}</strong>
                {dup.seatCodes && dup.seatCodes.length > 0 && (
                  <span className="ml-1 font-mono text-[10px] text-neutral-400">
                    ({dup.seatCodes.join(', ')})
                  </span>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center justify-end pt-1">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-vercel-overlay focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98]"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset & Pindai Ulang</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 4. Kartu status INVALID, UNPAID, EXPIRED, atau kendala jaringan
  const invalidTitle = getInvalidResultTitle(result.errorCode);
  const statusBadge = result.errorCode || (result.httpStatus ? `HTTP ${result.httpStatus}` : null);

  // Merender kartu hasil kegagalan validasi beserta tombol pindai ulang
  return (
    <div className="mx-auto w-full max-w-sm rounded-2xl border border-neutral-800 bg-vercel-card/95 p-4 shadow-vercel-card backdrop-blur-md">
      <div className="flex items-center justify-between gap-2 border-b border-neutral-800 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-amber-500/20 text-amber-400">
            <AlertTriangle className="h-4 w-4" />
          </span>
          <span className="text-xs font-bold text-neutral-100">{invalidTitle}</span>
        </div>
        <span className="font-mono text-[10px] text-neutral-400">
          {formatWibTime(result.timestamp)}
        </span>
      </div>

      <div className="mt-3 space-y-3 text-xs">
        <div className="space-y-2 rounded-xl border border-neutral-800 bg-neutral-900 p-3">
          {statusBadge && (
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                {statusBadge}
              </span>
              {result.httpStatus && (
                <span className="font-mono text-[10px] text-neutral-500">
                  Status {result.httpStatus}
                </span>
              )}
            </div>
          )}
          <p className="text-[11px] leading-relaxed text-neutral-200">
            {result.message || 'Kode QR tidak dikenali atau bukan tiket screening reguler Sinemus.'}
          </p>
        </div>

        <div className="flex items-center justify-end pt-1">
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 px-4 py-2 text-xs font-medium text-neutral-200 transition hover:bg-vercel-overlay hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98]"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Pindai Ulang</span>
          </button>
        </div>
      </div>
    </div>
  );
}
