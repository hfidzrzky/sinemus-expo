/**
 * @file SinemusResolutionMenu.tsx
 * Berkas ini mendefinisikan komponen menu popover pemilih kualitas resolusi video pada pemutar SinemusCinemaPlayer.
 * Memungkinkan pengguna memilih mode adaptif otomatis (ABR Auto) atau mengunci resolusi tertentu (misal 1080p, 720p, 480p).
 */

// Mengimpor React untuk deklarasi tipe komponen JSX
import React from 'react';
// Mengimpor ikon centang untuk menandai resolusi yang sedang aktif
import { Check } from 'lucide-react';
// Mengimpor tipe track resolusi video
import type { ResolutionTrack } from '../types';

/**
 * Properti (props) untuk komponen SinemusResolutionMenu.
 */
export interface SinemusResolutionMenuProps {
  /** Daftar varian track resolusi yang tersedia dari manifest HLS */
  tracks: ResolutionTrack[];
  /** ID track resolusi yang sedang dipilih ('auto' atau ID track spesifik) */
  selectedTrackId: number | 'auto';
  /** Callback saat pengguna memilih salah satu opsi resolusi */
  onSelect: (trackId: number | 'auto') => void;
  /** Status buka/tutup menu popover resolusi */
  isOpen: boolean;
  /** Callback untuk menutup menu popover */
  onClose: () => void;
}

/**
 * Komponen menu dropdown/popover kualitas video yang muncul di atas tombol pengaturan pemutar.
 */
export const SinemusResolutionMenu: React.FC<SinemusResolutionMenuProps> = ({
  tracks,
  selectedTrackId,
  onSelect,
  isOpen,
  onClose,
}) => {
  // Jangan merender DOM menu bila status isOpen false
  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop transparan layar penuh untuk menutup menu ketika pengguna mengklik area luar */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      {/* Panel Popover Daftar Resolusi Video */}
      <div className="absolute bottom-16 right-4 z-50 w-44 overflow-hidden rounded-xl border border-neutral-800 bg-vercel-card/95 p-1.5 shadow-vercel-card backdrop-blur-xl md:right-8">
        {/* Header Judul Menu */}
        <div className="border-b border-neutral-800/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-400">
          Kualitas Video
        </div>

        {/* Daftar Opsi Resolusi (Auto + Setiap Varian Track) */}
        <div className="mt-1 flex flex-col gap-0.5">
          {/* Opsi Kualitas Otomatis (Adaptive Bitrate / ABR) */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelect('auto');
              onClose();
            }}
            className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
              selectedTrackId === 'auto'
                ? 'bg-blue-600/15 font-semibold text-blue-400'
                : 'text-neutral-300 hover:bg-neutral-800/70 hover:text-white'
            }`}
          >
            <span>Otomatis (Auto)</span>
            {selectedTrackId === 'auto' && <Check className="h-3.5 w-3.5 text-blue-400" />}
          </button>

          {/* Opsi Varian Resolusi Manual dari Stream */}
          {tracks.map((track) => {
            const isSelected = selectedTrackId === track.id;
            return (
              <button
                key={track.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(track.id);
                  onClose();
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'bg-blue-600/15 font-semibold text-blue-400'
                    : 'text-neutral-300 hover:bg-neutral-800/70 hover:text-white'
                }`}
              >
                <span>{track.label}</span>
                {isSelected && <Check className="h-3.5 w-3.5 text-blue-400" />}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
