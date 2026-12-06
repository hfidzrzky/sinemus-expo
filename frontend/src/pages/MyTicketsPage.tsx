/**
 * Halaman daftar tiket bioskop dan film sewa VoD milik pengguna (MyTicketsPage).
 * Menampilkan banner pembayaran tertunda (pending), tab Tiket Bioskop dengan sub-filter
 * (Semua, Mendatang, Riwayat), serta tab Film Saya untuk akses streaming VoD aktif.
 */

// React dan hook state serta ref kontainer
import React, { useState, useRef } from 'react';
// Ikon antarmuka untuk tiket, film, peringatan error, panah navigasi, dan login
import { Ticket, Film, AlertCircle, ArrowRight, LogIn } from 'lucide-react';
// Utilitas penggabung class CSS secara kondisional
import { cn } from '@/lib/utils';
// Hook animasi scroll reveal dan kontrol smooth scroll Lenis
import { useScrollReveal, useLenis } from '@/hooks';
// Konstanta salinan teks antarmuka terpusat
import { UI_COPY } from '@/constants/ui-copy';
// Hook autentikasi pengguna
import { useAuth } from '@/features/auth';
// Helper penyimpanan token untuk mendeteksi fase re-hydrating sesi
import { tokenStorage } from '@/lib/token-storage';
// Query dan komponen domain tiket: daftar tiket, film sewa, hitungan aktif, kartu tiket, kartu sewa, banner pending
import {
  useMyTicketsQuery,
  useMyFilmsQuery,
  useTicketsAndFilmsCount,
  TicketCard,
  FilmRentalCard,
  PendingPaymentBanner,
  type TicketFilterStatus,
} from '@/features/tickets';
// Hook query pengaturan publik untuk durasi sewa VoD aktif
import { usePublicSettingsQuery } from '@/features/admin';

// Kontrak properti halaman MyTicketsPage
export interface MyTicketsPageProps {
  /** Callback navigasi internal SPA */
  onNavigate?: (path: string) => void;
}

// Tipe tab utama halaman: daftar tiket bioskop atau daftar film sewa VoD
type MainTab = 'tickets' | 'films';

// Komponen halaman Tiket & Film milik pengguna
export const MyTicketsPage: React.FC<MyTicketsPageProps> = ({ onNavigate }) => {
  // Referensi elemen root untuk animasi scroll reveal
  const pageRef = useRef<HTMLDivElement>(null);
  // Fungsi scroll ke bagian atas halaman (dipakai saat mengarahkan ke banner pending)
  const { scrollToTop } = useLenis();
  // Data pengguna terautentikasi dan trigger modal login
  const { currentUser, isAuthenticated, isLoading, openAuthModal } = useAuth();
  // Mengambil kebijakan durasi sewa VoD dari pengaturan publik
  const { data: publicSettings } = usePublicSettingsQuery();
  // Durasi akses sewa VoD dalam jam (fallback 48 jam)
  const vodRentalHours = publicSettings?.business_policies.vod_rental_duration_hours ?? 48;
  // State tab aktif utama ('tickets' atau 'films')
  const [activeTab, setActiveTab] = useState<MainTab>('tickets');
  // State sub-filter status tiket bioskop ('all', 'upcoming', 'past')
  const [ticketFilter, setTicketFilter] = useState<TicketFilterStatus>('all');

  // Mengambil daftar tiket pengguna sesuai sub-filter status yang dipilih
  const {
    data: tickets = [],
    isLoading: isLoadingTickets,
    isError: isErrorTickets,
    refetch: refetchTickets,
  } = useMyTicketsQuery(ticketFilter, Boolean(isAuthenticated && currentUser));

  // Mengambil daftar transaksi pending aktif pengguna (memiliki sisa waktu kunci kursi)
  const { data: pendingTickets = [], refetch: refetchPending } = useMyTicketsQuery(
    'pending',
    Boolean(isAuthenticated && currentUser)
  );
  // Penanda apakah pengguna memiliki transaksi pembayaran tiket yang masih tertunda
  const hasPendingTickets = pendingTickets.length > 0;

  // Mengambil jumlah tiket aktif mendatang dan film sewa aktif secara terpusat & konsisten
  const isUserAuthenticated = Boolean(isAuthenticated && currentUser);
  // Counter terpusat jumlah tiket aktif dan film aktif pada badge tab
  const { activeTicketsCount, activeFilmsCount } = useTicketsAndFilmsCount(isUserAuthenticated);
  // Alias jumlah tiket aktif mendatang untuk empty state tab Riwayat
  const activeUpcomingCount = activeTicketsCount;
  // Alias jumlah tiket aktif untuk badge tab Tiket Bioskop
  const activeTicketCount = activeTicketsCount;
  // Alias jumlah film aktif untuk badge tab Film Saya
  const activeFilmCount = activeFilmsCount;

  // Mengambil daftar film VoD yang pernah/sedang disewa pengguna
  const {
    data: films = [],
    isLoading: isLoadingFilms,
    isError: isErrorFilms,
    refetch: refetchFilms,
  } = useMyFilmsQuery(isUserAuthenticated);

  // Memicu ulang animasi scroll reveal saat tab, filter, atau data berubah
  useScrollReveal(pageRef, [
    isAuthenticated,
    isLoading,
    activeTab,
    ticketFilter,
    isLoadingTickets,
    isLoadingFilms,
    tickets.length,
    films.length,
  ]);

  // Sesi sedang di-load ulang (re-hydrating) dari token storage: jangan tampilkan unauthenticated view
  if (isLoading && tokenStorage.hasToken()) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="space-y-4">
          <div className="h-8 w-48 animate-pulse rounded-lg bg-neutral-800/60" />
          <div className="h-4 w-72 animate-pulse rounded-lg bg-neutral-800/40" />
          <div className="mt-8 space-y-3">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-36 w-full animate-pulse rounded-2xl border border-neutral-800/60 bg-neutral-900/40"
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Tampilan ajakan login ketika pengguna belum terautentikasi
  if (!isAuthenticated || !currentUser) {
    return (
      <div ref={pageRef} data-reveal="heading" className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-neutral-800 bg-neutral-900 text-sinemus-blue shadow-vercel-card">
          <Ticket className="h-8 w-8" />
        </div>
        <h1 className="font-display text-2xl font-bold text-white">
          Masuk untuk Melihat Tiket & Film
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-neutral-400">
          Silakan masuk dengan akun Google Anda untuk mengakses seluruh e-tiket dan film digital
          sewa aktif milik Anda.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={openAuthModal}
            className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black shadow-sm transition-colors hover:bg-neutral-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98]"
          >
            <LogIn className="h-4 w-4" />
            <span>Masuk Akun</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate?.('/')}
            className="rounded-xl border border-neutral-800 bg-neutral-900 px-5 py-2.5 text-sm font-semibold text-neutral-300 transition-colors hover:bg-neutral-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98]"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12">
      {/* 1. Clean Header */}
      <div data-reveal="heading" className="pb-6">
        <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
          Tiket & Film
        </h1>
        <p className="mt-1 text-sm text-neutral-400">
          Akses e-tiket screening dan film streaming aktif Anda.
        </p>
      </div>

      {/* Pending Payment Alert Banners (Seluruh Pesanan Aktif Menunggu Penyelesaian Pembayaran) */}
      {hasPendingTickets && (
        <div className="mb-6 space-y-4">
          {pendingTickets.map((pendingTicket) => (
            <PendingPaymentBanner
              key={pendingTicket.order_id}
              ticket={pendingTicket}
              onPaymentSuccess={() => {
                refetchTickets();
                refetchPending();
              }}
            />
          ))}
        </div>
      )}

      {/* 2. Main Tabs Navigation (Minimalist Underline with Quiet Counters) */}
      <div data-reveal="block" className="flex border-b border-neutral-800/80">
        <button
          type="button"
          onClick={() => setActiveTab('tickets')}
          className={cn(
            'relative flex items-center gap-2 pb-3.5 pt-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue',
            activeTab === 'tickets' ? 'text-white' : 'text-neutral-400 hover:text-neutral-200'
          )}
        >
          <Ticket className="h-4 w-4" />
          <span>Tiket Bioskop</span>
          {activeTicketCount > 0 && (
            <span
              className={cn(
                'font-mono text-xs tabular-nums',
                activeTab === 'tickets' ? 'text-neutral-200' : 'text-neutral-500'
              )}
            >
              {activeTicketCount}
            </span>
          )}
          {activeTab === 'tickets' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-sinemus-blue" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('films')}
          className={cn(
            'relative ml-6 flex items-center gap-2 pb-3.5 pt-1 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue',
            activeTab === 'films' ? 'text-white' : 'text-neutral-400 hover:text-neutral-200'
          )}
        >
          <Film className="h-4 w-4" />
          <span>{UI_COPY.VOD.TAB_MY_MOVIES}</span>
          {activeFilmCount > 0 && (
            <span
              className={cn(
                'font-mono text-xs tabular-nums',
                activeTab === 'films' ? 'text-neutral-200' : 'text-neutral-500'
              )}
            >
              {activeFilmCount}
            </span>
          )}
          {activeTab === 'films' && (
            <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-sinemus-blue" />
          )}
        </button>
      </div>

      {/* 3. Sub-filter & Content */}
      <div className="pt-6">
        {activeTab === 'tickets' && (
          <div className="space-y-4">
            {/* Borderless Sub-Filter & Consolidated Gate Reminder */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="inline-flex items-center gap-1 text-xs">
                {(
                  [
                    { key: 'all', label: 'Semua' },
                    { key: 'upcoming', label: 'Mendatang' },
                    { key: 'past', label: 'Riwayat' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTicketFilter(item.key)}
                    className={cn(
                      'rounded-md px-2.5 py-1.5 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue',
                      ticketFilter === item.key
                        ? 'bg-neutral-800/80 text-white'
                        : 'text-neutral-400 hover:bg-neutral-900 hover:text-neutral-200'
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>

              {ticketFilter !== 'past' && tickets.length > 0 && (
                <p className="text-xs text-neutral-500">{UI_COPY.TICKETS.GATE_NOTICE_ACTIVE}</p>
              )}
            </div>

            {/* Loading */}
            {isLoadingTickets && (
              <div className="divide-y divide-neutral-800/80 overflow-hidden rounded-xl border border-neutral-800 bg-vercel-card">
                {[1, 2].map((i) => (
                  <div key={i} className="h-28 w-full animate-pulse bg-neutral-900/30" />
                ))}
              </div>
            )}

            {/* Error */}
            {isErrorTickets && !isLoadingTickets && (
              <div className="space-y-2 rounded-xl border border-rose-500/20 bg-rose-500/5 p-5 text-center">
                <AlertCircle className="mx-auto h-5 w-5 text-rose-400" />
                <p className="text-xs text-neutral-300">
                  Gagal memuat tiket. Silakan periksa koneksi dan coba lagi.
                </p>
                <button
                  type="button"
                  onClick={() => refetchTickets()}
                  className="rounded-lg bg-neutral-800 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98]"
                >
                  Coba Lagi
                </button>
              </div>
            )}

            {/* Contextual Empty State */}
            {!isLoadingTickets &&
              !isErrorTickets &&
              tickets.length === 0 &&
              (() => {
                const emptyState = (() => {
                  if (hasPendingTickets && ticketFilter !== 'past') {
                    return {
                      title: 'Pesanan Menunggu Pembayaran',
                      description:
                        pendingTickets.length > 1
                          ? `Anda memiliki ${pendingTickets.length} transaksi yang sedang menunggu pembayaran di atas. Selesaikan pembayaran sebelum batas waktu berakhir agar e-tiket Anda diterbitkan di sini.`
                          : 'Anda memiliki transaksi yang sedang menunggu pembayaran di banner atas. Selesaikan pembayaran sebelum batas waktu penguncian berakhir agar e-tiket Anda diterbitkan di sini.',
                      buttonLabel: 'Lihat Tagihan di Atas',
                      onAction: () => {
                        scrollToTop(false);
                      },
                    };
                  }

                  if (ticketFilter === 'past') {
                    return {
                      title: UI_COPY.TICKETS.EMPTY_STATE_PAST_TITLE,
                      description:
                        activeUpcomingCount > 0
                          ? UI_COPY.TICKETS.EMPTY_STATE_PAST_DESC_ACTIVE
                          : UI_COPY.TICKETS.EMPTY_STATE_PAST_DESC_EMPTY,
                      buttonLabel:
                        activeUpcomingCount > 0
                          ? `${UI_COPY.TICKETS.EMPTY_STATE_BTN_VIEW_UPCOMING} (${activeUpcomingCount})`
                          : UI_COPY.TICKETS.EMPTY_STATE_BTN_EXPLORE,
                      onAction:
                        activeUpcomingCount > 0
                          ? () => setTicketFilter('upcoming')
                          : () => onNavigate?.('/events'),
                    };
                  }

                  if (ticketFilter === 'upcoming') {
                    return {
                      title: UI_COPY.TICKETS.EMPTY_STATE_UPCOMING_TITLE,
                      description: UI_COPY.TICKETS.EMPTY_STATE_UPCOMING_DESC,
                      buttonLabel: UI_COPY.TICKETS.EMPTY_STATE_BTN_EXPLORE,
                      onAction: () => onNavigate?.('/events'),
                    };
                  }

                  // Default 'all'
                  return {
                    title: UI_COPY.TICKETS.EMPTY_STATE_ALL_TITLE,
                    description: UI_COPY.TICKETS.EMPTY_STATE_ALL_DESC,
                    buttonLabel: UI_COPY.TICKETS.EMPTY_STATE_BTN_EXPLORE,
                    onAction: () => onNavigate?.('/events'),
                  };
                })();

                return (
                  <div className="space-y-3 rounded-xl border border-dashed border-neutral-800/80 p-8 text-center">
                    <p className="text-sm font-semibold text-neutral-200">{emptyState.title}</p>
                    <p className="mx-auto max-w-sm text-xs leading-relaxed text-neutral-400">
                      {emptyState.description}
                    </p>
                    <button
                      type="button"
                      onClick={emptyState.onAction}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-sinemus-blue px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sinemus-blue-hover active:scale-[0.98]"
                    >
                      <span>{emptyState.buttonLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })()}

            {/* Ticket Hairline List Container */}
            {!isLoadingTickets && !isErrorTickets && tickets.length > 0 && (
              <div
                data-reveal-stagger
                className="divide-y divide-neutral-800/80 overflow-hidden rounded-xl border border-neutral-800 bg-vercel-card"
              >
                {tickets.map((ticket) => (
                  <TicketCard key={ticket.id} ticket={ticket} />
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'films' && (
          <div className="space-y-4">
            {/* Loading */}
            {isLoadingFilms && (
              <div className="divide-y divide-neutral-800/80 overflow-hidden rounded-xl border border-neutral-800 bg-vercel-card">
                {[1, 2].map((i) => (
                  <div key={i} className="h-28 w-full animate-pulse bg-neutral-900/30" />
                ))}
              </div>
            )}

            {/* Error */}
            {isErrorFilms && !isLoadingFilms && (
              <div className="space-y-2 rounded-xl border border-rose-500/20 bg-rose-500/5 p-5 text-center">
                <AlertCircle className="mx-auto h-5 w-5 text-rose-400" />
                <p className="text-xs text-neutral-300">
                  Gagal memuat film sewa. Silakan coba lagi.
                </p>
                <button
                  type="button"
                  onClick={() => refetchFilms()}
                  className="rounded-lg bg-neutral-800 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98]"
                >
                  Coba Lagi
                </button>
              </div>
            )}

            {/* Empty State */}
            {!isLoadingFilms && !isErrorFilms && films.length === 0 && (
              <div className="space-y-3 rounded-xl border border-dashed border-neutral-800/80 p-8 text-center">
                <p className="text-sm font-medium text-neutral-300">
                  Belum ada film di daftar streaming Anda
                </p>
                <p className="mx-auto max-w-xs text-xs text-neutral-500">
                  Nikmati koleksi film indie pilihan dengan masa akses streaming {vodRentalHours}{' '}
                  jam.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate?.('/movies')}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sinemus-blue px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-sinemus-blue-hover active:scale-[0.98]"
                >
                  <span>Katalog Film</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {/* Film Hairline List Container */}
            {!isLoadingFilms && !isErrorFilms && films.length > 0 && (
              <div
                data-reveal-stagger
                className="divide-y divide-neutral-800/80 overflow-hidden rounded-xl border border-neutral-800 bg-vercel-card"
              >
                {films.map((film) => (
                  <FilmRentalCard
                    key={film.movie_id}
                    film={film}
                    onWatch={(slug) => onNavigate?.(`/watch/${slug}`)}
                  />
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
