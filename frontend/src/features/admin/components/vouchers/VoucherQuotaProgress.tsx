/**
 * Komponen indikator bilah progres (progress bar) pemakaian kuota voucher beserta pewarnaan semantik.
 */

// Pustaka inti React
import React from 'react';

/**
 * Properti komponen VoucherQuotaProgress.
 */
export interface VoucherQuotaProgressProps {
  /** Jumlah kuota voucher yang telah digunakan oleh pembeli. */
  usedQuota: number;
  /** Total kuota voucher yang tersedia. */
  totalQuota: number;
  /** Menampilkan label angka dan persentase di atas bilah progres (default: true). */
  showLabel?: boolean;
}

/**
 * Bilah progres pemakaian kuota voucher dengan warna hijau, kuning (>=80%), atau merah (habis).
 */
export function VoucherQuotaProgress({
  usedQuota,
  totalQuota,
  showLabel = true,
}: VoucherQuotaProgressProps): React.JSX.Element {
  // Menghindari pembagian nol dengan batas bawah 1 pada total kuota
  const safeTotal = Math.max(1, totalQuota);
  // Persentase pemakaian kuota yang dibatasi maksimal 100%
  const percentage = Math.min(100, Math.round((usedQuota / safeTotal) * 100));
  // Status apakah kuota voucher sudah habis seluruhnya
  const isFull = usedQuota >= totalQuota;

  // Menentukan warna batang progres dan teks indikator berdasarkan tingkat pemakaian
  let barColor = 'bg-emerald-500';
  let textColor = 'text-emerald-400';

  if (isFull) {
    barColor = 'bg-rose-500';
    textColor = 'text-rose-400';
  } else if (percentage >= 80) {
    barColor = 'bg-amber-500';
    textColor = 'text-amber-400';
  }

  // Merender label rasio kuota dan bilah progres visual
  return (
    <div className="min-w-[120px] max-w-[160px] space-y-1">
      {/* Label jumlah terpakai/total dan persentase atau status habis */}
      {showLabel && (
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-mono tabular-nums text-neutral-400">
            {usedQuota}/{totalQuota} Kuota
          </span>
          <span className={`font-mono font-semibold tabular-nums ${textColor}`}>
            {isFull ? 'Habis' : `${percentage}%`}
          </span>
        </div>
      )}
      {/* Track dan batang isi progres pemakaian kuota */}
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-800/80">
        <div
          className={`h-full rounded-full transition-all duration-300 ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
