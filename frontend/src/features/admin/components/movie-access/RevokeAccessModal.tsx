/**
 * Komponen modal dialog untuk mencabut hak akses tonton film VoD pengguna secara manual oleh admin.
 */

// Hook React untuk state alasan pencabutan dan catatan internal
import React, { useState } from 'react';
// Portal React untuk merender modal langsung ke document.body
import { createPortal } from 'react-dom';
// Ikon Lucide untuk tombol tutup dan tanda peringatan pencabutan akses
import { X, AlertTriangle } from 'lucide-react';
// Utilitas toast untuk menampilkan notifikasi sukses atau gagal
import { toast } from 'sonner';
// Hook mutasi pencabutan akses beserta tipe item akses dan payload dari barrel fitur admin
import {
  useRevokeMovieAccessMutation,
  type AdminMovieAccessItem,
  type RevokeMovieAccessPayload,
} from '@/features/admin';

/**
 * Properti komponen RevokeAccessModal.
 */
export interface RevokeAccessModalProps {
  /** Data item hak akses film yang akan dicabut; null jika modal tertutup. */
  accessItem: AdminMovieAccessItem | null;
  /** Callback untuk menutup modal. */
  onClose: () => void;
}

/**
 * Modal konfirmasi pencabutan hak akses streaming VoD milik pengguna.
 */
export function RevokeAccessModal({
  accessItem,
  onClose,
}: RevokeAccessModalProps): React.JSX.Element | null {
  // State pilihan alasan pencabutan akses
  const [reason, setReason] = useState<RevokeMovieAccessPayload['revoke_reason']>('manual_admin');
  // State catatan internal admin sebagai jejak audit
  const [notes, setNotes] = useState('');

  // Mutasi API untuk mencabut hak akses film pada server
  const revokeMutation = useRevokeMovieAccessMutation();

  // Tidak merender modal jika tidak ada item akses yang dipilih
  if (!accessItem) return null;

  // Handler submit formulir pencabutan hak akses ke API
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      await revokeMutation.mutateAsync({
        id: accessItem.id,
        payload: {
          revoke_reason: reason,
          admin_notes: notes || null,
        },
      });

      toast.success(`Hak akses film untuk "${accessItem.user_email}" berhasil dicabut.`);
      onClose();
    } catch {
      toast.error('Gagal mencabut hak akses film.');
    }
  };

  // Merender dialog melalui Portal ke document.body
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Lapisan backdrop gelap penutup latar belakang */}
      <div
        className="fixed inset-0 bg-black/85 backdrop-blur-md transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Kontainer utama dialog modal */}
      <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-neutral-800 bg-vercel-card shadow-2xl">
        {/* Bagian header modal dengan ikon peringatan dan tombol tutup */}
        <div className="flex items-center justify-between border-b border-neutral-800 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl border border-neutral-800 bg-neutral-900 text-rose-400">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <div>
              <h3 className="font-display text-sm font-bold text-white">
                Cabut Hak Akses Film (Revoke)
              </h3>
              <p className="text-[11px] text-neutral-400">
                Akses streaming penonton akan langsung dinonaktifkan.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Bagian formulir pencabutan hak akses film */}
        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          {/* Blok ringkasan identitas pengguna dan judul film target */}
          <div className="space-y-1 rounded-xl border border-neutral-800 bg-vercel-elevated p-3 text-xs">
            <p className="text-neutral-400">
              Pengguna: <strong className="text-white">{accessItem.user_name}</strong> (
              {accessItem.user_email})
            </p>
            <p className="text-neutral-400">
              Film: <strong className="text-white">{accessItem.movie_title}</strong>
            </p>
          </div>

          {/* Pilihan dropdown alasan pencabutan akses */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300">
              Alasan Pencabutan Akses <span className="text-red-400">*</span>
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value as typeof reason)}
              className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3.5 py-2 text-xs text-white focus:border-red-500 focus:outline-none"
            >
              <option value="manual_admin">
                Penarikan Manual Kebijakan Admin (Admin Decision)
              </option>
              <option value="refund">Refund Pembayaran Transaksi</option>
              <option value="violation">Pelanggaran Syarat & Ketentuan / Pembajakan</option>
              <option value="system_error">Kesalahan Sistem / Duplikasi Akses</option>
            </select>
          </div>

          {/* Input catatan internal admin untuk audit */}
          <div>
            <label className="block text-xs font-semibold text-neutral-300">
              Catatan Internal Admin
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Catatan verifikasi audit..."
              className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3.5 py-2 text-xs text-white placeholder-neutral-500 focus:border-red-500 focus:outline-none"
            />
          </div>

          {/* Baris tombol aksi batal dan konfirmasi cabut akses */}
          <div className="flex items-center justify-end gap-2 border-t border-neutral-800/80 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-neutral-800 px-4 py-2 text-xs font-semibold text-neutral-400 hover:bg-neutral-800 hover:text-white"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={revokeMutation.isPending}
              className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
            >
              {revokeMutation.isPending ? 'Mencabut...' : 'Konfirmasi Cabut Akses'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
