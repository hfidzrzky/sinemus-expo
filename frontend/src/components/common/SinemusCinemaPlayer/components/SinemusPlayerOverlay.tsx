/**
 * @file SinemusPlayerOverlay.tsx
 * Berkas ini mendefinisikan komponen overlay status pemutar video SinemusCinemaPlayer.
 * Menangani dua kondisi utama: layar kesalahan (error state) dengan tombol muat ulang, serta indikator spinner buffering jaringan.
 */

// Mengimpor React untuk deklarasi tipe komponen JSX
import React from 'react';
// Mengimpor ikon peringatan error dan tombol muat ulang dari lucide-react
import { AlertCircle, RefreshCw } from 'lucide-react';

/**
 * Properti (props) untuk komponen SinemusPlayerOverlay.
 */
export interface SinemusPlayerOverlayProps {
  /** Status apakah Shaka Player sedang melakukan buffering */
  isBuffering: boolean;
  /** Pesan error jika aliran video gagal dimuat atau diputar */
  errorMessage: string | null;
  /** Callback untuk memuat ulang pemutar video saat terjadi error */
  onRetry: () => void;
}

/**
 * Komponen overlay transparan/penuh untuk menampilkan pesan error atau indikator buffering di atas pemutar video.
 */
export const SinemusPlayerOverlay: React.FC<SinemusPlayerOverlayProps> = ({
  isBuffering,
  errorMessage,
  onRetry,
}) => {
  // 1. Tampilan Overlay Error (prioritas tertinggi bila terjadi kegagalan streaming)
  if (errorMessage) {
    return (
      <div className="absolute inset-0 z-40 flex flex-col items-center justify-center bg-black/90 p-6 text-center backdrop-blur-md">
        {/* Ikon peringatan error */}
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-red-900/40 bg-red-950/40 text-red-400">
          <AlertCircle className="h-6 w-6" />
        </div>
        {/* Judul dan rincian pesan error */}
        <h4 className="text-sm font-bold text-white">Kendala Pemutaran Streaming</h4>
        <p className="mt-1 max-w-sm text-xs text-neutral-400">{errorMessage}</p>
        {/* Tombol untuk memicu inisialisasi ulang pemutar */}
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-sinemus-blue px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sinemus-blue-hover active:scale-[0.98]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Muat Ulang Video</span>
        </button>
      </div>
    );
  }

  // 2. Tampilan Spinner Buffering di tengah layar (tidak menghalangi klik pointer)
  if (isBuffering) {
    return (
      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/20">
        <div className="flex flex-col items-center gap-2">
          <div className="h-10 w-10 animate-spin rounded-full border-2 border-blue-500 border-t-transparent shadow-md" />
          <span className="font-mono text-[10px] font-semibold text-neutral-300">
            Memuat Buffer...
          </span>
        </div>
      </div>
    );
  }

  // Tidak merender overlay apabila pemutaran berjalan normal tanpa error ataupun buffering
  return null;
};
