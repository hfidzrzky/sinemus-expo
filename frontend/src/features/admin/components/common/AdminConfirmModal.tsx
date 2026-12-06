/**
 * Komponen modal konfirmasi umum panel admin untuk aksi penghapusan atau peringatan kritis.
 */

// Impor React dan useEffect untuk listener tombol keyboard Escape
import React, { useEffect } from 'react';
// Impor ikon peringatan, hapus, loading, dan tutup dari lucide-react
import { AlertTriangle, Trash2, Loader2, X } from 'lucide-react';

/**
 * Properti komponen AdminConfirmModal untuk mengonfigurasi isi, varian warna, dan callback aksi.
 */
export interface AdminConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: React.ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  isLoading?: boolean;
  variant?: 'danger' | 'warning' | 'primary';
  onConfirm: () => void;
  onClose: () => void;
}

/**
 * Modal dialog konfirmasi yang dapat ditutup dengan tombol Escape atau klik backdrop selama tidak sedang memproses.
 */
export function AdminConfirmModal({
  isOpen,
  title,
  description,
  confirmLabel = 'Ya, Hapus',
  cancelLabel = 'Batal',
  isLoading = false,
  variant = 'danger',
  onConfirm,
  onClose,
}: AdminConfirmModalProps): React.JSX.Element | null {
  // Efek untuk menutup modal saat pengguna menekan tombol Escape (jika tidak sedang loading)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen && !isLoading) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isLoading, onClose]);

  // Jangan render elemen modal apa pun saat kondisi tertutup
  if (!isOpen) return null;

  // Penanda gaya visual varian berbahaya (merah) vs peringatan (amber)
  const isDanger = variant === 'danger';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
      className="animate-in fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm transition-opacity"
      onClick={() => {
        if (!isLoading) onClose();
      }}
    >
      {/* Kontainer utama dialog konfirmasi */}
      <div
        className="w-full max-w-md overflow-hidden rounded-2xl border border-neutral-800 bg-vercel-card p-6 shadow-2xl transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header modal: ikon indikator, judul, deskripsi, dan tombol tutup */}
        <div className="flex items-start gap-3.5">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
              isDanger
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                : 'border-amber-500/30 bg-amber-500/10 text-amber-400'
            }`}
          >
            {isDanger ? <Trash2 className="h-5 w-5" /> : <AlertTriangle className="h-5 w-5" />}
          </div>

          <div className="min-w-0 flex-1">
            <h3 id="confirm-modal-title" className="font-display text-sm font-bold text-white">
              {title}
            </h3>
            <div className="mt-1 text-xs leading-relaxed text-neutral-400">{description}</div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-lg p-1 text-neutral-500 transition hover:bg-neutral-800 hover:text-white disabled:opacity-30"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-end gap-2.5 border-t border-neutral-800/80 pt-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="rounded-xl border border-neutral-800 px-4 py-2 text-xs font-semibold text-neutral-400 transition hover:bg-neutral-800 hover:text-white disabled:opacity-40"
          >
            {cancelLabel}
          </button>

          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-md transition disabled:opacity-50 ${
              isDanger ? 'bg-rose-600 hover:bg-rose-500' : 'bg-amber-600 hover:bg-amber-500'
            }`}
          >
            {isLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{isLoading ? 'Memproses...' : confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
