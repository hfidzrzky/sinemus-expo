/**
 * Halaman fallback 404 (NotFoundPage).
 * Menampilkan pesan error rute tidak ditemukan dengan dukungan dua konteks:
 * tampilan portal admin (scope='admin') dan tampilan publik/customer (scope='customer').
 */

// Hook React dan ref untuk referensi kontainer halaman
import React, { useRef } from 'react';
// Ikon dekoratif dan navigasi untuk tampilan 404 admin dan customer
import { Film, Home, Calendar, LayoutDashboard, SearchX } from 'lucide-react';
// Hook animasi scroll reveal pada elemen halaman
import { useScrollReveal } from '@/hooks';

// Kontrak properti komponen NotFoundPage
export interface NotFoundPageProps {
  /** Path URL saat ini yang tidak cocok dengan rute terdaftar */
  currentPath: string;
  /** Callback navigasi internal SPA ke rute lain */
  onNavigate: (path: string) => void;
  /** Konteks tampilan halaman 404: 'customer' (publik) atau 'admin' (dashboard) */
  scope?: 'customer' | 'admin';
}

// Komponen halaman 404 yang menyesuaikan tampilan untuk admin maupun customer
export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  currentPath,
  onNavigate,
  scope = 'customer',
}) => {
  // Referensi elemen <main> untuk target animasi scroll reveal
  const pageRef = useRef<HTMLElement>(null);
  // Penanda apakah halaman 404 sedang dirender di dalam scope admin
  const isAdmin = scope === 'admin';
  // Nilai path yang ditampilkan ke pengguna, fallback ke window.location.pathname jika kosong
  const displayPath =
    currentPath || (typeof window !== 'undefined' ? window.location.pathname : '/');

  // Memicu animasi scroll reveal ulang saat scope atau currentPath berubah
  useScrollReveal(pageRef, [scope, currentPath]);

  // Tampilan khusus 404 untuk sub-halaman admin yang tidak ditemukan
  if (isAdmin) {
    return (
      <main
        ref={pageRef}
        data-reveal-stagger
        className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center"
      >
        {/* Ikon indikator rute admin tidak ditemukan */}
        <div
          data-reveal-item
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-neutral-800 bg-vercel-card text-amber-400"
        >
          <SearchX className="h-7 w-7" />
        </div>

        {/* Informasi kode error 404 dan detail path admin yang tidak terdaftar */}
        <div data-reveal-item className="mt-6 space-y-2">
          <span className="inline-flex items-center rounded-md border border-amber-500/20 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-amber-400">
            404 — Admin Menu Not Found
          </span>
          <h1 className="font-display text-2xl font-bold text-white sm:text-3xl">
            Sub-Halaman Admin Tidak Ditemukan
          </h1>
          <p className="mx-auto max-w-md text-sm text-neutral-400">
            Rute administrasi{' '}
            <code className="rounded bg-neutral-800/80 px-1.5 py-0.5 text-xs text-neutral-300">
              {displayPath}
            </code>{' '}
            tidak terdaftar dalam portal kontrol Sinemus.
          </p>
        </div>

        {/* Tombol aksi navigasi cepat kembali ke dashboard atau manajemen screening */}
        <div data-reveal-item className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/admin/dashboard')}
            className="inline-flex items-center gap-2 rounded-xl bg-sinemus-blue px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sinemus-blue-hover active:scale-[0.98]"
          >
            <LayoutDashboard className="h-4 w-4" />
            Kembali ke Dashboard
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/admin/events')}
            className="inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-vercel-card px-5 py-2.5 text-xs font-medium text-neutral-300 transition-colors hover:border-neutral-700 hover:text-white"
          >
            Kelola Screening Bioskop
          </button>
        </div>
      </main>
    );
  }

  // Tampilan 404 untuk halaman publik / customer
  return (
    <main
      ref={pageRef}
      data-reveal-stagger
      className="mx-auto flex min-h-[65vh] max-w-4xl flex-col items-center justify-center px-4 py-20 text-center"
    >
      {/* Ikon film dengan badge angka 404 */}
      <div
        data-reveal-item
        className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-neutral-800 bg-vercel-card text-sinemus-blue shadow-vercel-card"
      >
        <Film className="h-8 w-8 stroke-[1.5]" />
        <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-neutral-700 bg-vercel-elevated font-mono text-[10px] font-semibold tabular-nums text-neutral-300">
          404
        </span>
      </div>

      {/* Judul dan keterangan rute publik yang tidak ditemukan */}
      <div data-reveal-item className="space-y-3">
        <span className="inline-flex items-center rounded-md border border-sinemus-blue/25 bg-sinemus-blue/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-sinemus-blue-light">
          Halaman Tidak Ditemukan
        </span>
        <h1 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Tayangan yang Anda Cari Tidak Ada
        </h1>
        <p className="mx-auto max-w-lg text-sm text-neutral-400">
          Alamat rute{' '}
          <code className="rounded bg-neutral-800/80 px-2 py-0.5 text-xs text-neutral-300">
            {displayPath}
          </code>{' '}
          tidak terdaftar, sudah dipindahkan, atau tidak dapat diakses langsung sebagai halaman web.
        </p>
      </div>

      {/* Tombol navigasi pemulihan ke beranda, jadwal event, atau katalog film */}
      <div data-reveal-item className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2 rounded-xl bg-sinemus-blue px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-sinemus-blue-hover active:scale-[0.98]"
        >
          <Home className="h-4 w-4" />
          Kembali ke Beranda
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/events')}
          className="inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-vercel-card px-5 py-2.5 text-xs font-medium text-neutral-300 transition-colors hover:border-neutral-700 hover:text-white"
        >
          <Calendar className="h-4 w-4 text-neutral-400" />
          Jadwal Screening Bioskop
        </button>
        <button
          type="button"
          onClick={() => onNavigate('/movies')}
          className="inline-flex items-center gap-2 rounded-xl border border-neutral-800 bg-vercel-card px-5 py-2.5 text-xs font-medium text-neutral-300 transition-colors hover:border-neutral-700 hover:text-white"
        >
          <Film className="h-4 w-4 text-neutral-400" />
          Katalog Film VoD
        </button>
      </div>
    </main>
  );
};

// Ekspor default NotFoundPage untuk kompatibilitas lazy import atau default import
export default NotFoundPage;
