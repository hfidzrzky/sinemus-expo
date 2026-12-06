/**
 * Komponen lencana indikator status penguncian nomor WhatsApp pengguna (`is_phone_locked`).
 */

// Pustaka inti React
import React from 'react';
// Ikon gembok terkunci dan terbuka dari Lucide
import { Lock, Unlock } from 'lucide-react';

/**
 * Properti komponen UserPhoneLockBadge.
 */
export interface UserPhoneLockBadgeProps {
  /** Status apakah nomor WhatsApp sudah terkunci permanen setelah pengisian pertama. */
  isLocked: boolean;
  /** Nomor WhatsApp pengguna untuk membedakan status 'Belum Terkunci' dan 'Belum Terisi'. */
  phoneNumber?: string | null;
}

/**
 * Lencana status penguncian nomor WhatsApp pada profil pengguna admin.
 */
export function UserPhoneLockBadge({
  isLocked,
  phoneNumber,
}: UserPhoneLockBadgeProps): React.JSX.Element {
  // Tampilkan badge hijau terkunci jika isLocked bernilai true
  if (isLocked) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-emerald-400">
        <Lock className="h-3 w-3" />
        <span>Terkunci</span>
      </span>
    );
  }

  // Tampilkan badge kuning belum terkunci atau belum terisi sesuai keberadaan phoneNumber
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 text-[10px] font-bold text-amber-400">
      <Unlock className="h-3 w-3 text-amber-400" />
      <span>{phoneNumber ? 'Belum Terkunci' : 'Belum Terisi'}</span>
    </span>
  );
}
