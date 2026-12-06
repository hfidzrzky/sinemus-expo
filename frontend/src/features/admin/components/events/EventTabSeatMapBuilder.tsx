/**
 * Komponen Tab 3 formulir event (Interactive Seat Map Studio) untuk merancang denah kursi Reguler, VIP, dan Gang per studio bioskop.
 */

// Impor React untuk komponen fungsional dan hooks bawaan
import React from 'react';
// Impor ikon kontrol dimensi, studio, kunci read-only, dan kursi terjual dari lucide-react
import { Sliders, Film, Lock, X } from 'lucide-react';
// Impor custom hook headless useSeatMapEditor untuk mengelola state matriks kursi dan toggle gang
import { useSeatMapEditor } from '../../hooks/useSeatMapEditor';
// Impor tipe data input venue dan konfigurasi denah kursi studio
import type { EventVenueFormInput, StudioSeatMapConfig } from '../../types';

/**
 * Properti komponen EventTabSeatMapBuilder untuk pemilihan studio target dan sinkronisasi konfigurasi denah.
 */
export interface EventTabSeatMapBuilderProps {
  venues?: EventVenueFormInput[];
  selectedStudioKey?: string;
  studioConfigs?: Record<string, StudioSeatMapConfig>;
  onSelectStudioKey?: (studioKey: string) => void;
  onApplyToAllStudios?: (capacity: number, config: StudioSeatMapConfig) => void;
  onSeatConfigChange?: (studioKey: string, config: StudioSeatMapConfig) => void;
}

/**
 * Properti komponen internal editor grid kursi untuk satu studio tertentu.
 */
interface StudioSeatGridEditorProps {
  studioKey: string;
  initialConfig?: StudioSeatMapConfig;
  onSaveConfig?: (config: StudioSeatMapConfig) => void;
  onApplyToAllStudios?: (capacity: number, config: StudioSeatMapConfig) => void;
}

/**
 * Editor grid denah kursi terisolasi untuk satu studio (mendukung mode terkunci jika sudah ada tiket terjual).
 */
function StudioSeatGridEditor({
  studioKey: _studioKey,
  initialConfig,
  onSaveConfig,
  onApplyToAllStudios,
}: StudioSeatGridEditorProps): React.JSX.Element {
  // Status kunci denah dan daftar kode kursi yang sudah terjual lunas (tidak dapat diubah)
  const isLocked = Boolean(initialConfig?.isLocked);
  const paidSeatCodes = initialConfig?.paidSeatCodes || [];

  // Inisialisasi state editor denah kursi melalui custom hook useSeatMapEditor
  const {
    rows,
    setRows,
    columns,
    setColumns,
    disabledSeats,
    vipSeats,
    aisleColumns,
    aisleSeats,
    seatMatrix,
    totalSeats,
    availableSeatsCount,
    standardSeatsCount,
    vipSeatsCount,
    cycleSeatStatus,
    toggleAisleColumn,
    isAisleColumn,
    vipPriceSurcharge,
    setVipPriceSurcharge,
  } = useSeatMapEditor({
    initialRows: initialConfig?.rows ?? 6,
    initialColumns: initialConfig?.columns ?? 10,
    initialDisabledSeats: initialConfig?.disabledSeats ?? [],
    initialVipSeats: initialConfig?.vipSeats ?? [],
    initialAisleColumns: initialConfig?.aisleColumns ?? [],
    initialAisleSeats: initialConfig?.aisleSeats ?? [],
    initialVipPriceSurcharge: initialConfig?.vipPriceSurcharge ?? 20000,
    isLocked,
  });

  // Notify parent on change
  React.useEffect(() => {
    onSaveConfig?.({
      rows,
      columns,
      disabledSeats,
      vipSeats,
      aisleColumns,
      aisleSeats,
      vipPriceSurcharge,
      totalCapacity: availableSeatsCount,
      isLocked: initialConfig?.isLocked,
      lockedReason: initialConfig?.lockedReason,
      paidSeatCodes: initialConfig?.paidSeatCodes,
    });
  }, [
    rows,
    columns,
    disabledSeats,
    vipSeats,
    aisleColumns,
    aisleSeats,
    vipPriceSurcharge,
    availableSeatsCount,
    initialConfig?.isLocked,
    initialConfig?.lockedReason,
    initialConfig?.paidSeatCodes,
    onSaveConfig,
  ]);

  return (
    <div className="space-y-6">
      {/* Locked Studio Seat Map Alert Banner */}
      {isLocked && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-gradient-to-r from-amber-500/15 via-amber-500/5 to-transparent p-4 text-xs">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/50 bg-amber-500/20 text-amber-400">
            <Lock className="h-4 w-4" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="font-bold text-amber-300">
                Denah Studio Terkunci (Mode Baca Saja / Read-Only)
              </span>
              <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-400">
                LOCKED
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-neutral-300">
              {initialConfig?.lockedReason
                ? `Konfigurasi denah kursi tidak dapat diubah karena terdapat tiket yang telah lunas: ${initialConfig.lockedReason}.`
                : 'Konfigurasi denah kursi pada sesi studio ini tidak dapat diubah karena telah memiliki transaksi tiket penonton yang lunas (Paid).'}
            </p>
          </div>
        </div>
      )}

      {/* Grid Configuration Controls */}
      <div className="flex flex-wrap items-center gap-6 rounded-xl border border-neutral-800 bg-vercel-elevated p-4 text-xs">
        <div className="flex items-center gap-3">
          <Sliders className="h-4 w-4 text-blue-400" />
          <span className="font-bold text-white">Dimensi Denah:</span>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-neutral-400">Jumlah Baris:</label>
          <input
            type="number"
            min="2"
            max="16"
            disabled={isLocked}
            value={rows}
            onChange={(e) => setRows(Math.min(16, Math.max(2, Number(e.target.value))))}
            className={`w-16 rounded-lg border border-neutral-700 bg-neutral-900 px-2 py-1 text-center font-bold text-white focus:border-blue-500 focus:outline-none ${
              isLocked ? 'cursor-not-allowed opacity-50' : ''
            }`}
          />
          <span className="text-[11px] text-neutral-500">
            (A - {String.fromCharCode(64 + rows)})
          </span>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-neutral-400">Jumlah Kolom Kursi:</label>
          <input
            type="number"
            min="4"
            max="18"
            disabled={isLocked}
            value={columns}
            onChange={(e) => setColumns(Math.min(18, Math.max(4, Number(e.target.value))))}
            className={`w-16 rounded-lg border border-neutral-700 bg-neutral-900 px-2 py-1 text-center font-bold text-white focus:border-blue-500 focus:outline-none ${
              isLocked ? 'cursor-not-allowed opacity-50' : ''
            }`}
          />
          <span className="text-[11px] text-neutral-500">(1 - {columns})</span>
        </div>

        {onApplyToAllStudios && (
          <button
            type="button"
            disabled={isLocked}
            onClick={() =>
              onApplyToAllStudios(availableSeatsCount, {
                rows,
                columns,
                disabledSeats: [],
                vipSeats,
                aisleColumns,
                aisleSeats,
                vipPriceSurcharge,
                totalCapacity: availableSeatsCount,
              })
            }
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold ${
              isLocked
                ? 'cursor-not-allowed border-neutral-800 bg-neutral-900/50 text-neutral-600'
                : 'border-blue-500/30 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 hover:text-blue-300'
            }`}
            title={
              isLocked
                ? 'Tidak dapat menerapkan denah dari studio yang terkunci ke studio lain'
                : undefined
            }
          >
            Terapkan Denah Ini ({availableSeatsCount} Kursi) ke Semua Studio
          </button>
        )}

        {/* Legend — 1:1 SSOT with customer SeatGrid (Kategori Kursi | Struktur & Status) */}
        <div className="ml-auto flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px]">
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex h-5 w-5 items-center justify-center rounded-md border border-neutral-700 bg-neutral-900 font-mono text-[9px] font-medium text-neutral-300"
            >
              1
            </span>
            <span className="text-neutral-300">Reguler</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="relative flex h-5 w-5 items-center justify-center rounded-md border border-amber-500/60 bg-amber-500/10 font-mono text-[9px] font-semibold text-amber-300"
            >
              <span className="absolute inset-x-1 top-0 h-[1.5px] rounded-full bg-amber-400/80" />1
            </span>
            <span className="text-amber-300">VIP</span>
          </div>

          <span aria-hidden="true" className="hidden h-3.5 w-px bg-neutral-800 sm:inline-block" />

          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex h-5 w-5 items-center justify-center rounded-md border border-dashed border-neutral-700 bg-vercel-canvas font-mono text-[10px] font-medium text-neutral-500"
            >
              +
            </span>
            <span className="text-neutral-400">Gang</span>
          </div>
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex h-5 w-5 items-center justify-center rounded-md border border-neutral-800/70 bg-vercel-canvas text-neutral-600"
            >
              <X className="h-3 w-3" strokeWidth={2.25} />
            </span>
            <span className="text-neutral-500">Terjual</span>
          </div>
        </div>
      </div>

      {/* VIP Surcharge Configuration Banner (Only shown if studio has VIP seats) */}
      {vipSeatsCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-amber-500/30 bg-vercel-elevated p-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-amber-500/40 bg-amber-500/10 font-mono text-[10px] font-bold text-amber-300">
              VIP
            </div>
            <div>
              <div className="font-semibold text-amber-300">
                Selisih Tarif Kursi VIP ({vipSeatsCount} Kursi)
              </div>
              <div className="text-[11px] text-neutral-400">
                Tambahan harga tiket VIP otomatis diterapkan di atas tarif reguler untuk seluruh
                sesi jam tayang studio ini di Tab 2.
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-lg border border-amber-500/30 bg-vercel-card px-2.5 py-1">
              <span className="font-mono text-xs font-medium text-neutral-400">+Rp</span>
              <input
                type="text"
                disabled={isLocked}
                value={vipPriceSurcharge.toLocaleString('id-ID')}
                onChange={(e) => {
                  const val = parseInt(e.target.value.replace(/\D/g, ''), 10) || 0;
                  setVipPriceSurcharge(val);
                }}
                className={`w-20 bg-transparent text-center font-mono font-semibold tabular-nums text-amber-300 focus:outline-none ${
                  isLocked ? 'cursor-not-allowed opacity-60' : ''
                }`}
              />
            </div>
            <div className="flex items-center gap-1">
              {[10000, 15000, 20000, 25000, 50000].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  disabled={isLocked}
                  onClick={() => setVipPriceSurcharge(preset)}
                  className={`rounded-md px-2 py-1 font-mono text-[11px] font-semibold tabular-nums transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] active:scale-[0.98] ${
                    isLocked
                      ? 'cursor-not-allowed border border-neutral-800 bg-vercel-card text-neutral-600'
                      : vipPriceSurcharge === preset
                        ? 'bg-amber-500 text-black'
                        : 'border border-neutral-800 bg-vercel-card text-neutral-400 hover:border-neutral-700 hover:text-white'
                  }`}
                >
                  +{preset / 1000}rb
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Screen Canvas Visual */}
      <div className="admin-canvas-scrollbar overflow-x-auto rounded-2xl border border-neutral-800 bg-vercel-card p-4 sm:p-6">
        <div className="mx-auto flex min-w-max flex-col items-center space-y-6">
          {/* Minimalist Architectural Cinema Screen (1:1 SSOT with SeatGrid) */}
          <div className="w-full max-w-md text-center">
            <div className="mx-auto h-2 w-full rounded-t-full border-t-2 border-[#0066FF]" />
            <span className="mt-2 inline-block font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-500">
              Layar Bioskop
            </span>
          </div>

          {/* Seat Grid & Column Headers */}
          <div className="space-y-1.5 pt-2">
            {/* Top Column Numbers Header */}
            <div className="flex items-center justify-center gap-2">
              <span className="w-6 select-none text-center font-mono text-xs text-transparent sm:w-7" />
              <div className="flex items-center gap-1.5 sm:gap-2">
                {Array.from({ length: columns }).map((_, cIdx) => (
                  <span
                    key={cIdx + 1}
                    className="w-8 select-none text-center font-mono text-[10px] font-medium tabular-nums text-neutral-500 sm:w-9 sm:text-xs"
                  >
                    {cIdx + 1}
                  </span>
                ))}
              </div>
              <span className="w-6 select-none text-center font-mono text-xs text-transparent sm:w-7" />
            </div>

            {/* Matrix Rows */}
            {seatMatrix.map((row, rIdx) => (
              <div key={rIdx} className="flex items-center justify-center gap-2">
                {/* Row Label Left */}
                <span className="w-6 select-none text-center font-mono text-xs font-medium text-neutral-500 sm:w-7">
                  {row[0]?.rowLabel}
                </span>

                {/* All Cells in this row */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {row.map((cell) => {
                    const isPaid = Boolean(cell.seatCode && paidSeatCodes.includes(cell.seatCode));

                    if (isPaid) {
                      const paidLabel = `Kursi ${cell.seatCode} — Terjual (tidak dapat diubah)`;
                      return (
                        <div
                          key={cell.gridKey}
                          role="img"
                          aria-label={paidLabel}
                          title={paidLabel}
                          className="relative flex h-8 w-8 cursor-not-allowed select-none items-center justify-center rounded-md border border-neutral-800/70 bg-vercel-canvas text-neutral-600 sm:h-9 sm:w-9 sm:rounded-lg"
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
                        </div>
                      );
                    }

                    if (cell.type === 'aisle') {
                      const aisleLabel = isLocked
                        ? `Gang Kolom ${cell.gridColumn} (${cell.rowLabel}) — Studio terkunci`
                        : `Gang Kolom ${cell.gridColumn} (${cell.rowLabel}) — Klik untuk pasang Kursi Reguler`;
                      return (
                        <button
                          key={cell.gridKey}
                          type="button"
                          disabled={isLocked}
                          onClick={() => cycleSeatStatus(cell.gridKey)}
                          aria-label={aisleLabel}
                          title={aisleLabel}
                          className={`group relative flex h-8 w-8 items-center justify-center rounded-md border border-dashed border-neutral-700/80 bg-vercel-canvas font-mono text-[11px] font-medium text-neutral-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] sm:h-9 sm:w-9 sm:rounded-lg ${
                            isLocked
                              ? 'cursor-not-allowed opacity-50'
                              : 'transition-all duration-150 hover:border-[#0066FF]/60 hover:bg-vercel-elevated hover:text-blue-400 active:scale-95'
                          }`}
                        >
                          +
                        </button>
                      );
                    }

                    if (cell.type === 'vip') {
                      const vipLabel = isLocked
                        ? `Kursi VIP ${cell.seatCode} — Studio terkunci`
                        : `Kursi VIP ${cell.seatCode} — Klik untuk ubah ke Gang`;
                      return (
                        <button
                          key={cell.gridKey}
                          type="button"
                          disabled={isLocked}
                          onClick={() => cycleSeatStatus(cell.gridKey)}
                          aria-label={vipLabel}
                          title={vipLabel}
                          className={`group relative flex h-8 w-8 items-center justify-center rounded-md border border-amber-500/60 bg-amber-500/10 font-mono text-[11px] font-semibold tabular-nums text-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] sm:h-9 sm:w-9 sm:rounded-lg sm:text-xs ${
                            isLocked
                              ? 'cursor-not-allowed opacity-75'
                              : 'transition-all duration-150 hover:border-amber-400 hover:bg-amber-500/20 active:scale-95'
                          }`}
                        >
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-x-1.5 top-0 h-[1.5px] rounded-full bg-amber-400/80"
                          />
                          {cell.seatNumber}
                        </button>
                      );
                    }

                    const regularLabel = isLocked
                      ? `Kursi Reguler ${cell.seatCode} — Studio terkunci`
                      : `Kursi Reguler ${cell.seatCode} — Klik untuk ubah ke VIP`;
                    return (
                      <button
                        key={cell.gridKey}
                        type="button"
                        disabled={isLocked}
                        onClick={() => cycleSeatStatus(cell.gridKey)}
                        aria-label={regularLabel}
                        title={regularLabel}
                        className={`group relative flex h-8 w-8 items-center justify-center rounded-md border border-neutral-700 bg-neutral-900 font-mono text-[11px] font-medium tabular-nums text-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] sm:h-9 sm:w-9 sm:rounded-lg sm:text-xs ${
                          isLocked
                            ? 'cursor-not-allowed opacity-75'
                            : 'transition-all duration-150 hover:border-neutral-500 hover:bg-neutral-800 hover:text-white active:scale-95'
                        }`}
                      >
                        {cell.seatNumber}
                      </button>
                    );
                  })}
                </div>

                {/* Row Label Right */}
                <span className="w-6 select-none text-center font-mono text-xs font-medium text-neutral-500 sm:w-7">
                  {row[0]?.rowLabel}
                </span>
              </div>
            ))}

            {/* Quick Aisle Column Controls */}
            <div className="flex flex-col items-center gap-2 pt-5">
              <span className="text-[11px] font-medium text-neutral-400">
                {isLocked
                  ? 'Konfigurasi gang vertikal terkunci karena studio memiliki transaksi tiket berbayar:'
                  : 'Klik nomor kolom di bawah untuk toggle gang vertikal satu kolom penuh:'}
              </span>
              <div className="flex items-center justify-center gap-2">
                <span className="w-6 select-none text-center sm:w-7" />
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {Array.from({ length: columns }).map((_, cIdx) => {
                    const colNum = cIdx + 1;
                    const isAisle = isAisleColumn(colNum);
                    return (
                      <button
                        key={colNum}
                        type="button"
                        disabled={isLocked}
                        aria-pressed={isAisle}
                        onClick={() => toggleAisleColumn(colNum)}
                        className={`h-7 w-8 rounded-md font-mono text-[10px] font-semibold tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0066FF] sm:w-9 ${
                          isLocked
                            ? 'cursor-not-allowed border border-neutral-800 bg-vercel-elevated text-neutral-600'
                            : isAisle
                              ? 'border border-dashed border-[#0066FF]/60 bg-[#0066FF]/15 text-blue-300 transition-all duration-150 active:scale-95'
                              : 'border border-neutral-800 bg-vercel-elevated text-neutral-400 transition-all duration-150 hover:border-neutral-700 hover:bg-vercel-overlay hover:text-white active:scale-95'
                        }`}
                        title={
                          isLocked
                            ? `Kolom ${colNum} — Denah Terkunci`
                            : `Toggle gang vertikal kolom ${colNum} (${isAisle ? 'Saat ini Gang. Klik untuk kembalikan jadi Kursi' : 'Klik untuk ubah seluruh kolom jadi Gang'})`
                        }
                      >
                        {isAisle ? 'Gang' : colNum}
                      </button>
                    );
                  })}
                </div>
                <span className="w-6 select-none text-center sm:w-7" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Summary Metrics Banner */}
      <div className="grid grid-cols-2 gap-3 rounded-xl border border-neutral-800 bg-vercel-elevated p-4 text-center sm:grid-cols-4">
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-500">
            Total Dimensi Grid
          </span>
          <p className="mt-1 font-mono text-base font-bold tabular-nums text-white">
            {totalSeats} Sel
          </p>
        </div>
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-400">
            Kapasitas Tersedia
          </span>
          <p className="mt-1 font-mono text-base font-bold tabular-nums text-blue-400">
            {availableSeatsCount} Kursi
          </p>
        </div>
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-neutral-400">
            Kursi Reguler
          </span>
          <p className="mt-1 font-mono text-base font-bold tabular-nums text-neutral-200">
            {standardSeatsCount} Kursi
          </p>
        </div>
        <div>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-400">
            Kursi VIP
          </span>
          <p className="mt-1 font-mono text-base font-bold tabular-nums text-amber-300">
            {vipSeatsCount} Kursi
          </p>
        </div>
      </div>
    </div>
  );
}

/**
 * Komponen utama Tab 3 pembuat denah kursi dengan bilah pemilih target venue & studio.
 */
export function EventTabSeatMapBuilder({
  venues,
  selectedStudioKey,
  studioConfigs,
  onSelectStudioKey,
  onApplyToAllStudios,
  onSeatConfigChange,
}: EventTabSeatMapBuilderProps): React.JSX.Element {
  // Collect all unique venue + studio pairs
  const studioTargets = React.useMemo(() => {
    if (!venues || venues.length === 0) return [];
    const list: Array<{ key: string; label: string; venueName: string; studioName: string }> = [];

    venues.forEach((v, vIdx) => {
      const vName = v.venue_name || `Bioskop #${vIdx + 1}`;
      const uniqueStudios = new Set<string>();

      v.schedules?.forEach((s) => {
        const sName = s.studio_name || 'Studio 1';
        if (!uniqueStudios.has(sName)) {
          uniqueStudios.add(sName);
          list.push({
            key: `${vIdx}__${sName}`,
            label: `${vName} — ${sName}`,
            venueName: vName,
            studioName: sName,
          });
        }
      });

      if (uniqueStudios.size === 0) {
        list.push({
          key: `${vIdx}__Studio 1`,
          label: `${vName} — Studio 1`,
          venueName: vName,
          studioName: 'Studio 1',
        });
      }
    });

    return list;
  }, [venues]);

  // Kunci studio aktif yang sedang disunting pada grid editor
  const activeStudioKey =
    selectedStudioKey && studioTargets.some((t) => t.key === selectedStudioKey)
      ? selectedStudioKey
      : studioTargets[0]?.key || '0__Studio 1';

  return (
    <div className="space-y-6">
      <div>
        <h3 className="font-display text-sm font-bold text-white">
          Interactive Seat Map Studio (Generator Denah Kursi Bioskop)
        </h3>
        <p className="mt-1 text-xs text-neutral-400">
          Konfigurasi baris dan kolom denah fisik auditorium bioskop. Kapasitas kursi yang dapat
          dijual akan dihitung secara presisi dari denah ini.
        </p>
      </div>

      {/* Target Studio Selector Bar */}
      {studioTargets.length > 0 && (
        <div className="rounded-xl border border-neutral-800 bg-vercel-elevated p-3.5">
          <div className="flex items-center gap-2">
            <Film className="h-4 w-4 text-blue-400" />
            <span className="text-xs font-bold text-white">Target Studio Denah:</span>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {studioTargets.map((target) => {
              const isTargetLocked = Boolean(studioConfigs?.[target.key]?.isLocked);
              return (
                <button
                  key={target.key}
                  type="button"
                  onClick={() => onSelectStudioKey?.(target.key)}
                  className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all ${
                    activeStudioKey === target.key
                      ? 'bg-blue-600 text-white shadow-sm'
                      : isTargetLocked
                        ? 'border border-amber-500/30 bg-neutral-900 text-neutral-300 hover:border-amber-500/60 hover:text-white'
                        : 'bg-neutral-800 text-neutral-400 hover:text-white'
                  }`}
                >
                  {isTargetLocked && <Lock className="h-3 w-3 shrink-0 text-amber-400" />}
                  <span>{target.label}</span>
                  {isTargetLocked && (
                    <span className="rounded bg-amber-500/20 px-1 py-0.5 text-[9px] font-extrabold text-amber-400">
                      Terkunci
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Render the Isolated, Keyed Seat Grid Editor for the Active Studio */}
      <StudioSeatGridEditor
        key={activeStudioKey}
        studioKey={activeStudioKey}
        initialConfig={studioConfigs?.[activeStudioKey]}
        onSaveConfig={(cfg) => onSeatConfigChange?.(activeStudioKey, cfg)}
        onApplyToAllStudios={onApplyToAllStudios}
      />
    </div>
  );
}
