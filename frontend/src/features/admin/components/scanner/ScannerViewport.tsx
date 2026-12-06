/**
 * Komponen viewport kamera pemindai QR Code e-tiket beserta overlay bingkai bidik, status kamera, senter, dan pengalih kamera.
 */

// Pustaka inti React
import React from 'react';
// Ikon Lucide untuk kamera standby, ganti kamera, senter aktif/nonaktif, dan error akses kamera
import { Camera, SwitchCamera, Zap, ZapOff, AlertCircle } from 'lucide-react';

/**
 * Properti komponen ScannerViewport.
 */
export interface ScannerViewportProps {
  /** ID elemen DOM tempat pustaka html5-qrcode memasang stream video kamera. */
  viewportElementId: string;
  /** Status apakah kamera sedang aktif memindai. */
  isScanning: boolean;
  /** Menandakan pemindai sedang dalam masa jeda cooldown setelah memindai QR. */
  isCooldown: boolean;
  /** Pesan error jika izin kamera ditolak atau perangkat tidak ditemukan. */
  cameraError: string | null;
  /** Menandakan apakah perangkat kamera mendukung lampu kilat/senter (torch). */
  hasTorch: boolean;
  /** Status apakah lampu senter sedang menyala. */
  isTorchOn: boolean;
  /** Menandakan apakah tersedia lebih dari satu kamera untuk dialihkan. */
  canSwitchCamera: boolean;
  /** Callback untuk menyalakan atau mematikan lampu senter kamera. */
  onToggleTorch: () => void;
  /** Callback untuk beralih antara kamera depan dan belakang. */
  onSwitchCamera: () => void;
  /** Callback untuk memulai atau mencoba kembali menyalakan pemindai kamera. */
  onStartScanner: () => void;
}

/**
 * Area viewport kotak kamera pemindai QR dengan kontrol overlay minimalis.
 */
export function ScannerViewport({
  viewportElementId,
  isScanning,
  isCooldown,
  cameraError,
  hasTorch,
  isTorchOn,
  canSwitchCamera,
  onToggleTorch,
  onSwitchCamera,
  onStartScanner,
}: ScannerViewportProps): React.JSX.Element {
  // Merender kotak viewport kamera beserta seluruh lapisan overlay status dan kontrol
  return (
    <div className="relative mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-2xl border border-neutral-800 bg-black">
      {/* Elemen mount point untuk video stream dari HTML5 QR Scanner */}
      <div
        id={viewportElementId}
        className="h-full w-full [&_video]:h-full [&_video]:w-full [&_video]:object-cover"
      />

      {/* Lapisan overlay ketika kamera mati (standby) atau mengalami error izin/perangkat */}
      {(!isScanning || cameraError) && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-neutral-950 p-6 text-center">
          {cameraError ? (
            <>
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-800 bg-neutral-900 text-neutral-400">
                <AlertCircle className="h-5 w-5" />
              </div>
              <h3 className="font-sans text-xs font-semibold text-white">Gagal Mengakses Kamera</h3>
              <p className="mt-1 max-w-[240px] text-[11px] text-neutral-400">{cameraError}</p>
              <button
                type="button"
                onClick={onStartScanner}
                className="mt-4 rounded-lg bg-[#0066FF] px-4 py-2 text-xs font-semibold text-white shadow-sm transition duration-150 ease-out hover:bg-[#0052D4] focus-visible:ring-2 focus-visible:ring-[#0066FF] focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-[0.98]"
              >
                Coba Lagi
              </button>
            </>
          ) : (
            <>
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-800 bg-neutral-900 text-neutral-400">
                <Camera className="h-5 w-5" />
              </div>
              <h3 className="font-sans text-xs font-semibold text-white">Kamera Standby</h3>
              <p className="mt-1 max-w-[240px] text-[11px] text-neutral-400">
                Arahkan lensa kamera ke QR Code e-tiket penonton
              </p>
              <button
                type="button"
                onClick={onStartScanner}
                className="mt-4 rounded-lg bg-[#0066FF] px-4 py-2 text-xs font-semibold text-white shadow-sm transition duration-150 ease-out hover:bg-[#0052D4] focus-visible:ring-2 focus-visible:ring-[#0066FF] focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-[0.98]"
              >
                Nyalakan Kamera
              </button>
            </>
          )}
        </div>
      )}

      {/* Lapisan overlay bingkai target bidik QR dan indikator jeda cooldown */}
      {isScanning && !cameraError && (
        <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center">
          <div className="relative flex h-52 w-52 items-center justify-center">
            {/* Sleek Corner Markers */}
            <div className="absolute -left-1 -top-1 h-5 w-5 border-l-2 border-t-2 border-neutral-400" />
            <div className="absolute -right-1 -top-1 h-5 w-5 border-r-2 border-t-2 border-neutral-400" />
            <div className="absolute -bottom-1 -left-1 h-5 w-5 border-b-2 border-l-2 border-neutral-400" />
            <div className="absolute -bottom-1 -right-1 h-5 w-5 border-b-2 border-r-2 border-neutral-400" />

            {/* Subtle Scanning Indicator */}
            {!isCooldown && (
              <div className="absolute left-0 right-0 top-1/2 h-px animate-pulse bg-white/20 motion-reduce:animate-none" />
            )}

            {isCooldown && (
              <span className="rounded-full border border-neutral-800 bg-neutral-950/90 px-3 py-1 font-mono text-[10px] text-neutral-400">
                Siap memindai...
              </span>
            )}
          </div>
        </div>
      )}

      {/* Lapisan kontrol atas: lencana LIVE, tombol lampu senter, dan tombol ganti kamera */}
      {isScanning && !cameraError && (
        <div className="absolute left-3 right-3 top-3 z-20 flex items-center justify-between">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-neutral-800 bg-neutral-950/85 px-2.5 py-1 font-mono text-[10px] text-neutral-300">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500 motion-reduce:animate-none" />
            <span>LIVE</span>
          </div>

          <div className="flex items-center gap-1.5">
            {hasTorch && (
              <button
                type="button"
                onClick={onToggleTorch}
                className={`flex h-7 w-7 items-center justify-center rounded-lg border transition duration-150 ease-out focus-visible:ring-2 focus-visible:ring-[#0066FF] focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-95 ${
                  isTorchOn
                    ? 'border-[#0066FF] bg-[#0066FF] text-white'
                    : 'border-neutral-800 bg-neutral-950/85 text-neutral-300 hover:bg-vercel-overlay hover:text-white'
                }`}
                aria-label="Toggle Flashlight"
              >
                {isTorchOn ? (
                  <Zap className="h-3.5 w-3.5 fill-white" />
                ) : (
                  <ZapOff className="h-3.5 w-3.5" />
                )}
              </button>
            )}

            {canSwitchCamera && (
              <button
                type="button"
                onClick={onSwitchCamera}
                className="flex h-7 w-7 items-center justify-center rounded-lg border border-neutral-800 bg-neutral-950/85 text-neutral-300 transition duration-150 ease-out hover:bg-vercel-overlay hover:text-white focus-visible:ring-2 focus-visible:ring-[#0066FF] focus-visible:ring-offset-2 focus-visible:ring-offset-black active:scale-95"
                aria-label="Switch Camera"
              >
                <SwitchCamera className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
