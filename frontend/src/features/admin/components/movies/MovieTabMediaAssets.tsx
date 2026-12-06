/**
 * Komponen tab formulir manajemen aset visual film (poster portrait 2:3 dan backdrop landscape 16:9).
 */

// Pustaka inti React
import React from 'react';
// Komponen unggah gambar terintegrasi langsung dengan Cloudflare Images
import { CloudflareImageUpload } from '../common';
// Tipe payload pembuatan/pembaruan data film admin
import type { CreateMoviePayload } from '../../types';

/**
 * Properti komponen MovieTabMediaAssets.
 */
export interface MovieTabMediaAssetsProps {
  /** State data formulir film saat ini. */
  formData: CreateMoviePayload;
  /** Callback untuk memperbarui sebagian field pada formData. */
  onChange: (updates: Partial<CreateMoviePayload>) => void;
}

/**
 * Tab unggah aset poster dan backdrop sinematik film pada formulir admin.
 */
export function MovieTabMediaAssets({
  formData,
  onChange,
}: MovieTabMediaAssetsProps): React.JSX.Element {
  // Merender bagian header tab dan dua area unggah gambar Cloudflare
  return (
    <div className="space-y-6">
      {/* Bagian judul dan keterangan optimasi aset visual */}
      <div>
        <h3 className="font-display text-sm font-bold text-white">Aset Visual Sinematik</h3>
        <p className="mt-1 text-xs text-neutral-400">
          Unggah gambar poster portrait resmi (2:3) dan backdrop landscape (16:9) melalui Cloudflare
          Images dengan optimasi AVIF/WebP otomatis.
        </p>
      </div>

      {/* Grid dua kolom untuk unggahan poster portrait dan backdrop landscape */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Pengunggah Poster Portrait rasio 2:3 */}
        <CloudflareImageUpload
          label="Poster Portrait Film (2:3)"
          aspectRatio="2:3"
          required
          value={formData.poster_url || null}
          onChange={(url) => onChange({ poster_url: url || '' })}
          recommendedDimensions="600 × 900 px"
          assetType="movie_poster"
          helperText="Ditampilkan pada katalog kartu film beranda, pencarian, dan cover share media sosial."
        />

        {/* Pengunggah Backdrop Landscape rasio 16:9 */}
        <CloudflareImageUpload
          label="Backdrop Landscape Film (16:9)"
          aspectRatio="16:9"
          required
          value={formData.backdrop_url || null}
          onChange={(url) => onChange({ backdrop_url: url || '' })}
          recommendedDimensions="1920 × 1080 px"
          assetType="movie_backdrop"
          helperText="Ditampilkan sebagai latar belakang cinematic header halaman nonton dan Hero Carousel."
        />
      </div>
    </div>
  );
}
