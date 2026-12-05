import React, { useRef } from 'react';
import { Film, Home, Calendar, LayoutDashboard, SearchX } from 'lucide-react';
import { useScrollReveal } from '@/hooks';

export interface NotFoundPageProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  scope?: 'customer' | 'admin';
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  currentPath,
  onNavigate,
  scope = 'customer',
}) => {
  const pageRef = useRef<HTMLElement>(null);
  const isAdmin = scope === 'admin';
  const displayPath =
    currentPath || (typeof window !== 'undefined' ? window.location.pathname : '/');

  useScrollReveal(pageRef, [scope, currentPath]);

  if (isAdmin) {
    return (
      <main
        ref={pageRef}
        data-reveal-stagger
        className="flex min-h-[60vh] flex-col items-center justify-center px-4 py-16 text-center"
      >
        <div
          data-reveal-item
          className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-neutral-800 bg-vercel-card text-amber-400"
        >
          <SearchX className="h-7 w-7" />
        </div>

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

  return (
    <main
      ref={pageRef}
      data-reveal-stagger
      className="mx-auto flex min-h-[65vh] max-w-4xl flex-col items-center justify-center px-4 py-20 text-center"
    >
      <div
        data-reveal-item
        className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-neutral-800 bg-vercel-card text-sinemus-blue shadow-vercel-card"
      >
        <Film className="h-8 w-8 stroke-[1.5]" />
        <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-neutral-700 bg-vercel-elevated font-mono text-[10px] font-semibold tabular-nums text-neutral-300">
          404
        </span>
      </div>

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

export default NotFoundPage;
