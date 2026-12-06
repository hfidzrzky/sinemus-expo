/**
 * Komponen tab formulir konfigurasi UID video Cloudflare Stream untuk film utama (full movie) dan trailer.
 */

// Pustaka inti React
import React from 'react';
// Komponen input khusus Cloudflare Stream UID dengan fitur unggah/pratinjau video
import { CloudflareStreamInput } from '../common';
// Tipe payload formulir data film admin
import type { CreateMoviePayload } from '../../types';

/**
 * Properti komponen MovieTabStreamConfig.
 */
export interface MovieTabStreamConfigProps {
  /** Data formulir film saat ini. */
  formData: CreateMoviePayload;
  /** Callback untuk memperbarui sebagian properti pada formData. */
  onChange: (updates: Partial<CreateMoviePayload>) => void;
  /** Callback untuk membuka modal uji putar video Cloudflare Stream berdasarkan UID dan judul. */
  onOpenTestModal: (uid: string, title?: string) => void;
}

/**
 * Tab konfigurasi video streaming HLS Cloudflare untuk full movie dan trailer.
 */
export function MovieTabStreamConfig({
  formData,
  onChange,
  onOpenTestModal,
}: MovieTabStreamConfigProps): React.JSX.Element {
  // Merender header penjelasan dan dua input Cloudflare Stream UID
  return (
    <div className="space-y-6">
      {/* Bagian judul dan keterangan proteksi token JWT streaming */}
      <div>
        <h3 className="font-display text-sm font-bold text-white">
          Konfigurasi Video & Streaming HLS
        </h3>
        <p className="mt-1 text-xs text-neutral-400">
          Sinkronisasi video full movie dan trailer yang dilindungi token JWT terenkripsi
          anti-bajakan.
        </p>
      </div>

      {/* Daftar input UID Cloudflare Stream untuk video utama dan trailer */}
      <div className="space-y-5">
        {/* Input UID video Full Movie (wajib diisi) */}
        <CloudflareStreamInput
          label="Cloudflare Stream Video UID (Full Movie)"
          required
          value={formData.cloudflare_video_uid || null}
          onChange={(val) => onChange({ cloudflare_video_uid: val || '' })}
          placeholder="Contoh: c0a9482bf1092a884fbc990182bcf01a"
          helperText="Video master 1080p terenkripsi dialirkan via protokol HLS (.m3u8) dengan Signed Playback Token."
          savedDurationMinutes={formData.duration_minutes}
          onOpenPreview={(uid) => onOpenTestModal(uid, `${formData.title || 'Film'} (Full Movie)`)}
        />

        {/* Input UID video Trailer publik (opsional) */}
        <CloudflareStreamInput
          label="Cloudflare Stream Trailer UID"
          optional
          value={formData.cloudflare_trailer_uid || null}
          onChange={(val) => onChange({ cloudflare_trailer_uid: val })}
          placeholder="Contoh: 884bf92a019eebc829910bfcd9281a99"
          helperText="Video trailer publik untuk preview gratis calon penonton sebelum menyewa film."
          onOpenPreview={(uid) => onOpenTestModal(uid, `${formData.title || 'Film'} (Trailer)`)}
        />
      </div>
    </div>
  );
}
