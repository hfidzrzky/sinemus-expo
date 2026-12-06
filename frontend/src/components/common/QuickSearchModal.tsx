/**
 * @file QuickSearchModal.tsx
 * Berkas ini mendefinisikan komponen modal pencarian cepat (Quick Search / Command Palette) untuk mencari event bioskop, film VoD, dan lokasi venue.
 * Mendukung pencarian ter-debounce ke backend, filter tab kategori, penyimpanan riwayat pencarian lokal, dan pintasan keyboard (Cmd/Ctrl+K & ESC).
 */

// Mengimpor React serta hook useEffect, useMemo, dan useRef untuk manajemen siklus hidup, memoize hasil filter, dan fokus input
import React, { useEffect, useMemo, useRef } from 'react';
// Mengimpor ikon pencarian, kategori media, penghapus, dan indikator pemuat dari lucide-react
import {
  Search,
  Film,
  Calendar,
  MapPin,
  X,
  ArrowRight,
  Loader2,
  Clock,
  Trash2,
} from 'lucide-react';
// Mengimpor utilitas penggabungan class Tailwind
import { cn } from '@/lib/utils';
// Mengimpor custom hook untuk pencarian ter-debounce dan pengelolaan riwayat pencarian lokal
import { useDebouncedSearch, useRecentSearches } from '@/hooks';
// Mengimpor query data event dari public gateway domain events
import { useEventsQuery } from '@/features/events';
// Mengimpor query data film dan helper format durasi dari public gateway domain movies
import { useMoviesQuery, formatMovieDuration } from '@/features/movies';

/**
 * Properti (props) untuk komponen QuickSearchModal.
 */
interface QuickSearchModalProps {
  /** Menentukan apakah modal pencarian sedang terbuka */
  isOpen: boolean;
  /** Callback untuk menutup modal pencarian */
  onClose: () => void;
  /** Callback opsional saat pengguna memilih salah satu item hasil pencarian */
  onSelectResult?: (type: 'movie' | 'event' | 'venue', slugOrId: string | number) => void;
}

/**
 * Struktur data terpadu untuk setiap baris item hasil pencarian (Event, Movie, maupun Venue).
 */
interface SearchItem {
  /** Identitas unik item */
  id: string | number;
  /** Slug unik untuk navigasi halaman detail */
  slug: string;
  /** Judul utama yang ditampilkan pada baris hasil */
  title: string;
  /** Informasi pendukung di bawah judul (venue, kota, genre, atau durasi) */
  subtitle: string;
  /** Jenis entitas item pencarian */
  type: 'movie' | 'event' | 'venue';
  /** Label kategori item */
  categoryLabel: string;
  /** Teks badge opsional di sebelah kanan judul */
  badgeText?: string;
  /** URL poster gambar thumbnail (jika tersedia) */
  imageUrl?: string;
}

/**
 * Tipe tab filter kategori di dalam modal pencarian cepat.
 */
type FilterTab = 'all' | 'event' | 'movie' | 'venue';

/**
 * Komponen modal dialog pencarian cepat lintas katalog Sinemus (Film, Event Screening, dan Venue Bioskop).
 */
export function QuickSearchModal({
  isOpen,
  onClose,
  onSelectResult,
}: QuickSearchModalProps): React.JSX.Element | null {
  // State tab kategori yang sedang dipilih oleh pengguna
  const [activeTab, setActiveTab] = React.useState<FilterTab>('all');
  // Referensi elemen input pencarian untuk auto-fokus saat modal dibuka atau dibersihkan
  const inputRef = useRef<HTMLInputElement>(null);

  // Riwayat Pencarian Terakhir Pengguna yang disimpan secara privat di LocalStorage (maksimal 6 entri)
  const { recentSearches, addRecentSearch, removeRecentSearch, clearRecentSearches } =
    useRecentSearches(6);

  // Headless Debounced Search Hook (jeda 300ms, minimal 2 karakter agar efisien dan responsif)
  const {
    inputValue: query,
    debouncedQuery,
    isDebouncing,
    setInputValue: setQuery,
    clearSearch,
    hasQuery,
  } = useDebouncedSearch({ delay: 300, minChars: 2 });

  // Parameter kueri event backend yang dimemoisasi berdasarkan kata kunci ter-debounce
  const eventQueryParams = useMemo(() => {
    return debouncedQuery ? { search: debouncedQuery } : undefined;
  }, [debouncedQuery]);

  // Parameter kueri film backend yang dimemoisasi berdasarkan kata kunci ter-debounce
  const movieQueryParams = useMemo(() => {
    return debouncedQuery ? { search: debouncedQuery } : undefined;
  }, [debouncedQuery]);

  // Mengambil daftar event aktif dari API hanya ketika modal sedang terbuka
  const {
    data: realEventsData,
    isLoading: isEventsLoading,
    isFetching: isEventsFetching,
  } = useEventsQuery(eventQueryParams, isOpen);

  // Mengambil daftar film VoD aktif dari API hanya ketika modal sedang terbuka
  const {
    data: realMovies = [],
    isLoading: isMoviesLoading,
    isFetching: isMoviesFetching,
  } = useMoviesQuery(movieQueryParams, isOpen);

  // 1. Ekstraksi Item Event murni menjadi format SearchItem (SSOT konsisten dengan Beranda)
  const eventItems = useMemo<SearchItem[]>(() => {
    const realEvents = realEventsData?.events ?? [];
    return realEvents.map((e) => ({
      id: e.id,
      slug: e.slug,
      title: e.title,
      subtitle: `${e.venue_name} • ${e.city}`,
      type: 'event' as const,
      categoryLabel: 'Event & Screening',
      badgeText: 'Screening',
      imageUrl: e.poster_url,
    }));
  }, [realEventsData?.events]);

  // 2. Ekstraksi Item Movie murni menjadi format SearchItem
  const movieItems = useMemo<SearchItem[]>(() => {
    return realMovies.map((m) => {
      const genreText = Array.isArray(m.genre) ? m.genre.join(', ') : m.genre;
      return {
        id: m.id,
        slug: m.slug,
        title: m.title,
        subtitle: `${genreText}${formatMovieDuration(m.duration_minutes) ? ` • ${formatMovieDuration(m.duration_minutes)}` : ''}`,
        type: 'movie' as const,
        categoryLabel: 'Film & VoD',
        badgeText: 'VoD Streaming',
        imageUrl: m.poster_url,
      };
    });
  }, [realMovies]);

  // 3. Ekstraksi Venue unik dari daftar event (untuk tab Lokasi atau pencarian khusus bioskop/kota)
  const venueItems = useMemo<SearchItem[]>(() => {
    const realEvents = realEventsData?.events ?? [];
    const uniqueVenues = new Map<string, SearchItem>();
    realEvents.forEach((e) => {
      const venueKey = `${e.venue_name}-${e.city}`.toLowerCase();
      if (!uniqueVenues.has(venueKey)) {
        uniqueVenues.set(venueKey, {
          id: `venue-${e.id}`,
          slug: e.slug,
          title: e.venue_name,
          subtitle: `${e.city} • Menayangkan: ${e.title}`,
          type: 'venue' as const,
          categoryLabel: 'Lokasi & Bioskop',
          badgeText: e.cinema_partner || 'Bioskop Partner',
        });
      }
    });
    return Array.from(uniqueVenues.values());
  }, [realEventsData?.events]);

  // Gabungan tayangan aktif yang benar-benar tayang (Event Screening + Film VoD) tanpa duplikasi venue
  const activeCatalogueItems = useMemo<SearchItem[]>(() => {
    return [...eventItems, ...movieItems];
  }, [eventItems, movieItems]);

  // Kata kunci pencarian yang sudah dirapikan huruf kecil dan spasi pinggirnya
  const trimmedQuery = query.toLowerCase().trim();

  // Daftar hasil pencarian tersaring berdasarkan tab aktif dan kata kunci pengguna
  const filteredResults = useMemo<SearchItem[]>(() => {
    const targetDataset: SearchItem[] =
      activeTab === 'event'
        ? eventItems
        : activeTab === 'movie'
          ? movieItems
          : activeTab === 'venue'
            ? venueItems
            : !trimmedQuery
              ? activeCatalogueItems // Tab 'all' sebelum ketik HANYA menampilkan tayangan aktif (tanpa duplikat venue)
              : [...eventItems, ...movieItems, ...venueItems]; // Tab 'all' saat ketik mencari ke seluruh entitas

    if (!trimmedQuery) {
      return targetDataset;
    }

    return targetDataset.filter((item) => {
      return (
        item.title.toLowerCase().includes(trimmedQuery) ||
        item.subtitle.toLowerCase().includes(trimmedQuery) ||
        (item.badgeText && item.badgeText.toLowerCase().includes(trimmedQuery))
      );
    });
  }, [activeTab, eventItems, movieItems, venueItems, activeCatalogueItems, trimmedQuery]);

  // Listener pintasan keyboard global (Cmd+K / Ctrl+K & ESC) untuk menutup modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) {
          onClose();
        }
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Otomatis memfokuskan kolom input pencarian beberapa milidetik setelah modal terbuka
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  // Tidak merender DOM modal bila isOpen bernilai false
  if (!isOpen) return null;

  /**
   * Menangani pemilihan item hasil pencarian: menyimpan ke riwayat lokal, memicu navigasi, dan menutup modal.
   */
  const handleSelectItem = (item: SearchItem) => {
    // Simpan ke riwayat pencarian riil (kata kunci ketikan atau judul item yang dipilih)
    if (trimmedQuery) {
      addRecentSearch(trimmedQuery);
    } else {
      addRecentSearch(item.title);
    }

    if (onSelectResult) {
      onSelectResult(item.type, item.slug);
    }
    onClose();
  };

  // Status indikator pemuatan ringan saat sedang debounce atau fetch ulang di latar belakang
  const isSearchPending = isDebouncing || isEventsFetching || isMoviesFetching;
  // Status skeleton awal apabila belum ada data cache sama sekali saat modal pertama dibuka
  const isLoading =
    (isEventsLoading || isMoviesLoading) && !realEventsData && realMovies.length === 0;

  return (
    // Backdrop dialog layar penuh dengan efek blur yang menutup modal saat area luar diklik
    <div
      role="dialog"
      aria-modal="true"
      className="animate-in fade-in fixed inset-0 z-50 flex items-start justify-center bg-black/80 p-3 pt-12 backdrop-blur-md duration-200 sm:p-6 sm:pt-20"
      onClick={onClose}
    >
      {/* Kartu kontainer utama modal pencarian (menghentikan propagasi klik agar tidak menutup modal) */}
      <div
        className="animate-in zoom-in-95 flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-neutral-800/90 bg-vercel-card shadow-2xl duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Bilah Input Pencarian Atas */}
        <div className="relative flex shrink-0 items-center border-b border-neutral-800/80 px-4">
          {isSearchPending ? (
            <Loader2 className="h-4.5 w-4.5 shrink-0 animate-spin text-[#0066FF] sm:h-5 sm:w-5" />
          ) : (
            <Search className="h-4.5 w-4.5 shrink-0 text-neutral-400 sm:h-5 sm:w-5" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari judul film, event bioskop, atau lokasi..."
            className="w-full bg-transparent px-3 py-4 text-xs font-medium text-white outline-none placeholder:text-neutral-500 sm:text-sm"
          />
          {/* Tombol hapus teks pencarian saat input tidak kosong */}
          {hasQuery && (
            <button
              type="button"
              onClick={() => {
                clearSearch();
                inputRef.current?.focus();
              }}
              aria-label="Bersihkan pencarian"
              className="mr-2 rounded-md p-1 text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          {/* Petunjuk tombol keyboard ESC pada layar desktop */}
          <kbd className="hidden select-none items-center rounded border border-neutral-800 bg-neutral-900 px-2 py-0.5 text-[10px] font-medium text-neutral-400 sm:inline-flex">
            ESC
          </kbd>
        </div>

        {/* Baris Tombol Tab Filter Kategori (Semua, Event Bioskop, Film, Lokasi) */}
        <div className="flex shrink-0 items-center gap-1.5 border-b border-neutral-800/40 bg-vercel-canvas px-4 py-2">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'event', label: 'Event Bioskop' },
              { id: 'movie', label: 'Film' },
              { id: 'venue', label: 'Lokasi' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'rounded-lg px-2.5 py-1 text-xs font-medium transition-all',
                activeTab === tab.id
                  ? 'bg-neutral-800 text-white shadow-sm'
                  : 'text-neutral-400 hover:bg-neutral-800/40 hover:text-neutral-200'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Kontainer Isi Hasil Pencarian (dapat digulir secara independen dari Lenis) */}
        <div data-lenis-prevent className="vercel-scrollbar flex-1 overflow-y-auto p-2 sm:p-3">
          {isLoading ? (
            /* Tampilan Skeleton Loading awal saat data belum tersedia */
            <div className="space-y-2 p-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="flex h-12 animate-pulse items-center gap-3 rounded-xl bg-neutral-900/40 px-3"
                >
                  <div className="h-7 w-7 rounded-lg bg-neutral-800" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3.5 w-1/3 rounded bg-neutral-800" />
                    <div className="h-2.5 w-1/2 rounded bg-neutral-800/70" />
                  </div>
                </div>
              ))}
            </div>
          ) : !trimmedQuery ? (
            /* TAMPILAN SEBELUM KETIK PENCARIAN (Riwayat Terakhir + Rekomendasi Tayang) */
            <div className="space-y-4 py-2">
              {/* Riwayat Pencarian Terakhir (Hanya tampil jika ada riwayat pencarian riil pengguna) */}
              {recentSearches.length > 0 && (
                <div className="px-2">
                  <div className="flex items-center justify-between pb-1">
                    <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                      <Clock className="h-3.5 w-3.5 text-neutral-500" />
                      <span>Pencarian Terakhir</span>
                    </div>
                    <button
                      type="button"
                      onClick={clearRecentSearches}
                      className="flex items-center gap-1 text-[10px] text-neutral-500 transition-colors hover:text-neutral-300"
                    >
                      <Trash2 className="h-3 w-3" />
                      <span>Hapus Semua</span>
                    </button>
                  </div>
                  {/* Chip daftar kata kunci riwayat pencarian yang bisa diklik ulang atau dihapus satu per satu */}
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {recentSearches.map((term) => (
                      <div
                        key={term}
                        className="group inline-flex items-center gap-1.5 rounded-lg border border-neutral-800 bg-neutral-900/70 py-1 pl-2.5 pr-1.5 text-xs text-neutral-300 transition-colors hover:border-neutral-700 hover:bg-neutral-800 hover:text-white"
                      >
                        <button
                          type="button"
                          onClick={() => setQuery(term)}
                          className="text-left font-medium"
                        >
                          {term}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            removeRecentSearch(term);
                          }}
                          aria-label={`Hapus ${term} dari riwayat`}
                          className="rounded p-0.5 text-neutral-500 transition-colors hover:bg-neutral-700/50 hover:text-neutral-300"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Rekomendasi Tayang Saat Ini (Konsisten SSOT dengan Beranda) */}
              <div className="space-y-1">
                <div className="px-2 pb-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                    {activeTab === 'venue' ? 'Bioskop & Venue Partner' : 'Sedang Tayang & Tersedia'}
                  </span>
                </div>
                {filteredResults.length > 0 ? (
                  filteredResults.map((item) => (
                    <SearchRowItem
                      key={`${item.type}-${item.id}`}
                      item={item}
                      onSelect={() => handleSelectItem(item)}
                    />
                  ))
                ) : (
                  <div className="py-6 text-center text-xs text-neutral-500">
                    {activeTab === 'movie'
                      ? 'Belum ada film streaming mandiri aktif.'
                      : 'Belum ada jadwal penayangan aktif.'}
                  </div>
                )}
              </div>
            </div>
          ) : filteredResults.length === 0 ? (
            /* Tampilan Keadaan Kosong ketika kata kunci tidak menemukan kecocokan */
            <div className="py-14 text-center">
              <p className="text-sm font-medium text-neutral-400">
                Tidak ada hasil untuk &ldquo;{query}&rdquo;
              </p>
              <p className="mt-1 text-xs text-neutral-400">
                Coba gunakan kata kunci nama film, bioskop, atau kota lain.
              </p>
            </div>
          ) : (
            /* Daftar Hasil Pencarian yang Cocok */
            <div className="space-y-1">
              {filteredResults.map((item) => (
                <SearchRowItem
                  key={`${item.type}-${item.id}`}
                  item={item}
                  onSelect={() => handleSelectItem(item)}
                />
              ))}
            </div>
          )}
        </div>

        {/* Footer Info Semantik Jumlah Hasil & Petunjuk Navigasi */}
        <div className="flex items-center justify-between border-t border-neutral-800/80 bg-vercel-canvas px-4 py-2.5 text-[11px] text-neutral-400">
          <div className="flex items-center gap-2">
            <span>Pencarian Sinemus</span>
            <span className="text-neutral-700">•</span>
            <span>
              {!trimmedQuery
                ? `${activeCatalogueItems.length} jadwal screening tersedia`
                : `${filteredResults.length} hasil ditemukan`}
            </span>
          </div>
          <span className="hidden sm:inline">Gunakan panah atau klik untuk memilih</span>
          <span className="inline sm:hidden">Ketuk untuk membuka</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Komponen Baris Hasil Pencarian dengan Styling Bersih dan Non-Jarring.
 * Merender thumbnail poster atau ikon kategori, judul, badge tipe, serta informasi tambahan.
 */
function SearchRowItem({
  item,
  onSelect,
}: {
  item: SearchItem;
  onSelect: () => void;
}): React.JSX.Element {
  // Memilih komponen ikon berdasarkan jenis entitas item (Film, Event, atau Venue)
  const Icon = item.type === 'movie' ? Film : item.type === 'event' ? Calendar : MapPin;

  return (
    <button
      type="button"
      onClick={onSelect}
      className="group flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-neutral-900/90"
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        {/* Thumbnail poster atau ikon monokromatik minimal */}
        {item.imageUrl ? (
          <img
            src={item.imageUrl}
            alt={item.title}
            className="h-10 w-7 shrink-0 rounded border border-neutral-800 object-cover shadow-sm"
          />
        ) : (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-neutral-800 bg-neutral-900/70 text-neutral-400 transition-colors group-hover:text-neutral-200">
            <Icon className="h-4 w-4" />
          </div>
        )}

        {/* Detail Teks Judul, Badge, dan Subjudul */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="truncate text-xs font-semibold text-neutral-100 group-hover:text-white sm:text-sm">
              {item.title}
            </span>
            {item.badgeText && (
              <span className="hidden shrink-0 rounded border border-neutral-800 bg-neutral-900/90 px-1.5 py-0.5 text-[10px] font-medium text-neutral-400 sm:inline-flex">
                {item.badgeText}
              </span>
            )}
          </div>
          <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-neutral-400">
            {item.badgeText && (
              <span className="inline-flex shrink-0 rounded border border-neutral-800 bg-neutral-900 px-1.5 py-0.5 text-[9px] font-medium text-neutral-400 sm:hidden">
                {item.badgeText}
              </span>
            )}
            <span className="truncate">{item.subtitle}</span>
          </div>
        </div>
      </div>

      {/* Ikon panah kanan sebagai indikator baris dapat diklik */}
      <ArrowRight className="ml-2 h-3.5 w-3.5 shrink-0 text-neutral-700 transition-all group-hover:translate-x-0.5 group-hover:text-neutral-300" />
    </button>
  );
}
