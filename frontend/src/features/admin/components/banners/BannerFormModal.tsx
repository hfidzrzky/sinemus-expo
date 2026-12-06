/**
 * Komponen modal formulir untuk membuat atau menyunting slide banner carousel beranda admin.
 */

// Impor React serta hook useEffect dan useState untuk manajemen state dan siklus hidup modal
import React, { useEffect, useState } from 'react';
// Impor ikon X, ImageIcon, dan Loader2 dari lucide-react untuk antarmuka modal dan tombol aksi
import { X, Image as ImageIcon, Loader2 } from 'lucide-react';
// Impor toast dari sonner untuk menampilkan notifikasi validasi dan hasil mutasi
import { toast } from 'sonner';
// Impor utilitas pengunci scroll body dan sanitasi URL eksternal yang aman
import { acquireBodyScrollLock, getSafeExternalUrl } from '@/lib/utils';
// Impor hook query dan mutasi React Query untuk data banner, daftar film, dan daftar event admin
import {
  useCreateBannerMutation,
  useUpdateBannerMutation,
  useAdminMoviesQuery,
  useAdminEventsQuery,
} from '../../api';
// Impor komponen unggah gambar Cloudflare untuk upload visual banner 16:9
import { CloudflareImageUpload } from '../common/CloudflareImageUpload';
// Impor komponen pratinjau langsung banner untuk simulasi tampilan penonton secara real-time
import { BannerLivePreview } from './BannerLivePreview';
// Impor tipe TypeScript untuk item banner admin, mode tampilan, dan payload pembuatan banner
import type { AdminBannerItem, AdminBannerDisplayMode, CreateBannerPayload } from '../../types';

/**
 * Properti komponen publik BannerFormModal untuk kontrol buka/tutup dan data banner yang diedit.
 */
export interface BannerFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  bannerToEdit?: AdminBannerItem | null;
  totalExistingBanners?: number;
}

/**
 * Properti komponen internal konten modal formulir banner.
 */
interface BannerFormModalContentProps {
  onClose: () => void;
  bannerToEdit?: AdminBannerItem | null;
  totalExistingBanners?: number;
}

/**
 * Komponen internal konten modal yang mengelola state formulir, sinkronisasi target, validasi, dan submit banner.
 */
function BannerFormModalContent({
  onClose,
  bannerToEdit,
  totalExistingBanners = 1,
}: BannerFormModalContentProps): React.JSX.Element {
  // Penanda apakah modal sedang dalam mode penyuntingan banner yang sudah ada
  const isEditing = Boolean(bannerToEdit);

  // Query daftar film dan event dari API admin untuk opsi tautan target dan auto-fill
  const { data: movies = [] } = useAdminMoviesQuery();
  const { data: events = [] } = useAdminEventsQuery();

  // State nilai input teks dan metadata sinematik pada formulir banner
  const [title, setTitle] = useState(bannerToEdit ? bannerToEdit.title : '');
  const [subtitle, setSubtitle] = useState(bannerToEdit ? bannerToEdit.subtitle : '');
  const [badgeText, setBadgeText] = useState<string>(bannerToEdit?.badge_text || 'PROMO SPESIAL');
  const [ageRating, setAgeRating] = useState<string>(
    bannerToEdit ? bannerToEdit.age_rating || '' : '13+'
  );
  const [genre, setGenre] = useState<string>(bannerToEdit ? bannerToEdit.genre || '' : '');
  const [releaseYear, setReleaseYear] = useState<string | number>(
    bannerToEdit && bannerToEdit.release_year ? bannerToEdit.release_year : new Date().getFullYear()
  );
  const [durationMinutes, setDurationMinutes] = useState<string | number>(
    bannerToEdit && bannerToEdit.duration_minutes ? bannerToEdit.duration_minutes : ''
  );
  // State URL gambar banner, mode tampilan slide, dan tipe/target tautan tujuan
  const [imageUrl, setImageUrl] = useState(bannerToEdit ? bannerToEdit.image_url : '');
  const [displayMode, setDisplayMode] = useState<AdminBannerDisplayMode>(
    bannerToEdit ? bannerToEdit.display_mode : 'spotlight'
  );
  const [linkType, setLinkType] = useState<'event' | 'movie' | 'url'>(
    bannerToEdit ? bannerToEdit.link_type : 'event'
  );
  const [movieId, setMovieId] = useState<number | ''>(
    bannerToEdit && bannerToEdit.movie_id ? bannerToEdit.movie_id : ''
  );
  const [eventId, setEventId] = useState<number | ''>(
    bannerToEdit && bannerToEdit.event_id ? bannerToEdit.event_id : ''
  );
  const [targetUrl, setTargetUrl] = useState(
    bannerToEdit ? bannerToEdit.target_url || bannerToEdit.target_identifier || '' : ''
  );
  // State label tombol CTA, prioritas urutan slide, dan status aktif publikasi
  const [buttonText, setButtonText] = useState(
    bannerToEdit ? bannerToEdit.button_text : 'Pesan Tiket Sekarang'
  );
  const [orderPriority, setOrderPriority] = useState(
    bannerToEdit ? bannerToEdit.order_priority : totalExistingBanners + 1
  );
  const [isActive, setIsActive] = useState(bannerToEdit ? bannerToEdit.is_active : true);

  // Mutasi untuk membuat banner baru dan memperbarui banner yang ada
  const createMutation = useCreateBannerMutation();
  const updateMutation = useUpdateBannerMutation();

  // Handler auto-fill saat admin memilih Film
  const handleMovieSelect = (selectedId: string) => {
    if (!selectedId) {
      setMovieId('');
      return;
    }
    const idNum = Number(selectedId);
    setMovieId(idNum);

    const found = movies.find((m) => m.id === idNum);
    if (found) {
      setTitle(found.title);
      if (found.age_rating) {
        setAgeRating(found.age_rating);
      }
      if (found.genre) {
        setGenre(Array.isArray(found.genre) ? found.genre.join(', ') : String(found.genre));
      }
      if (found.release_year) {
        setReleaseYear(found.release_year);
      }
      if (found.duration_minutes) {
        setDurationMinutes(found.duration_minutes);
      }
      const synopsis =
        found.synopsis_short ||
        (found as unknown as { synopsis?: string }).synopsis ||
        'Tonton Sekarang di Sinemus VoD';
      setSubtitle(synopsis);
      if (!isSpotlight) {
        setBadgeText('SOROTAN FILM');
      }
      if (buttonText === 'Pesan Tiket Sekarang' || !buttonText) {
        setButtonText('Sewa Film Sekarang');
      }
      if (found.backdrop_url && (!imageUrl || imageUrl.includes('unsplash.com'))) {
        setImageUrl(found.backdrop_url);
      }
    }
  };

  // Handler auto-fill saat admin memilih Event
  const handleEventSelect = (selectedId: string) => {
    if (!selectedId) {
      setEventId('');
      return;
    }
    const idNum = Number(selectedId);
    setEventId(idNum);

    const found = events.find((e) => e.id === idNum);
    if (found) {
      setTitle(found.title);
      if (found.age_rating) {
        setAgeRating(found.age_rating);
      }
      if (found.genre) {
        setGenre(Array.isArray(found.genre) ? found.genre.join(', ') : String(found.genre));
      }
      if (found.release_year) {
        setReleaseYear(found.release_year);
      }
      if (found.duration_minutes) {
        setDurationMinutes(found.duration_minutes);
      }
      const synopsis =
        found.synopsis_short ||
        (found.city ? `Penayangan Spesial di ${found.city}` : 'Tiket Screening Terbatas');
      setSubtitle(synopsis);
      if (!isSpotlight) {
        setBadgeText(found.cinema_partner || 'EVENT SCREENING');
      }
      if (buttonText === 'Sewa Film Sekarang' || !buttonText) {
        setButtonText('Pesan Tiket Sekarang');
      }
      if (found.backdrop_url && (!imageUrl || imageUrl.includes('unsplash.com'))) {
        setImageUrl(found.backdrop_url);
      }
    }
  };

  // Efek untuk mengunci scroll body dan menutup modal saat tombol Escape ditekan
  useEffect(() => {
    const releaseLock = acquireBodyScrollLock();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      releaseLock();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  // Flag turunan untuk menentukan mode tampilan yang sedang aktif dan ketersediaan overlay teks
  const isSpotlight =
    displayMode === 'spotlight' || displayMode === 'movie_spotlight' || displayMode === 'sorotan';
  const isImageOnly = displayMode === 'image_only';
  const hasOverlay = !isImageOnly;

  // Handler pergantian mode tampilan slide; mode sorotan otomatis mengalihkan link URL ke event
  const handleDisplayModeSelect = (mode: AdminBannerDisplayMode) => {
    setDisplayMode(mode);
    const willBeSpotlight =
      mode === 'spotlight' || mode === 'movie_spotlight' || mode === 'sorotan';
    if (willBeSpotlight && linkType === 'url') {
      setLinkType('event');
    }
  };

  // Handler validasi input, pembentukan payload, dan pengiriman data banner ke API
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!imageUrl.trim()) {
      toast.error('Gambar banner wajib diunggah.');
      return;
    }

    if (linkType === 'event' && !eventId) {
      toast.error('Silakan pilih event bioskop tujuan.');
      return;
    }
    if (linkType === 'movie' && !movieId) {
      toast.error('Silakan pilih film VoD tujuan.');
      return;
    }
    let sanitizedTargetUrl: string | null = null;
    if (linkType === 'url') {
      const trimmedTarget = targetUrl.trim();
      if (!trimmedTarget) {
        toast.error('Target URL / path tujuan wajib diisi.');
        return;
      }
      if (trimmedTarget.startsWith('/')) {
        sanitizedTargetUrl = trimmedTarget;
      } else {
        sanitizedTargetUrl = getSafeExternalUrl(trimmedTarget);
        if (!sanitizedTargetUrl) {
          toast.error('Target URL eksternal wajib diawali protokol http:// atau https://.');
          return;
        }
      }
    }

    // Ambil fallback judul dan subjudul dari data event atau film yang ditautkan
    const foundTargetEvent =
      linkType === 'event' && eventId ? events.find((e) => e.id === Number(eventId)) : null;
    const foundTargetMovie =
      linkType === 'movie' && movieId ? movies.find((m) => m.id === Number(movieId)) : null;
    const fallbackTitle = foundTargetEvent?.title || foundTargetMovie?.title || '';
    const fallbackSubtitle =
      foundTargetEvent?.synopsis_short ||
      (foundTargetMovie as unknown as { synopsis?: string })?.synopsis ||
      '';

    // Resolusi judul akhir berdasarkan mode tampilan yang dipilih
    const resolvedTitle = isSpotlight
      ? title.trim() || fallbackTitle || 'Sorotan Karya'
      : displayMode === 'rich_content'
        ? title.trim() || fallbackTitle
        : title.trim() || 'Banner Image';

    if (displayMode === 'rich_content' && !resolvedTitle) {
      toast.error('Judul banner wajib diisi atau pilih Karya (Film/Event) terkait.');
      return;
    }

    // Resolusi subjudul, badge promosi, dan teks tombol CTA sesuai mode tampilan
    const resolvedSubtitle = isSpotlight
      ? subtitle.trim() || fallbackSubtitle
      : displayMode === 'rich_content'
        ? subtitle.trim() || fallbackSubtitle
        : '';

    const resolvedBadge = isSpotlight
      ? null
      : displayMode === 'rich_content'
        ? badgeText
          ? badgeText.trim()
          : null
        : null;

    const defaultButtonText =
      linkType === 'event'
        ? 'Beli Tiket Presale'
        : linkType === 'movie'
          ? 'Sewa Film Sekarang'
          : 'Lihat Detail';

    const resolvedButtonText = hasOverlay ? buttonText.trim() || defaultButtonText : '';

    // Susun payload final sesuai kontrak CreateBannerPayload
    const payload: CreateBannerPayload = {
      title: resolvedTitle,
      subtitle: resolvedSubtitle,
      badge_text: resolvedBadge,
      age_rating: isSpotlight && ageRating ? ageRating.trim() : null,
      genre: isSpotlight && genre ? genre.trim() : null,
      release_year: isSpotlight && releaseYear ? Number(releaseYear) : null,
      duration_minutes: isSpotlight && durationMinutes ? Number(durationMinutes) : null,
      image_url: imageUrl.trim(),
      display_mode: displayMode,
      link_type: isSpotlight ? (linkType === 'movie' ? 'movie' : 'event') : linkType,
      movie_id: linkType === 'movie' && movieId ? Number(movieId) : null,
      event_id: linkType === 'event' && eventId ? Number(eventId) : null,
      target_url: !isSpotlight && linkType === 'url' ? sanitizedTargetUrl : null,
      button_text: resolvedButtonText,
      order_priority: Number(orderPriority) || 1,
      is_active: isActive,
    };

    try {
      if (isEditing && bannerToEdit) {
        await updateMutation.mutateAsync({ id: bannerToEdit.id, payload });
        toast.success('Slide banner berhasil diperbarui.');
      } else {
        await createMutation.mutateAsync(payload);
        toast.success('Slide banner baru berhasil diterbitkan.');
      }
      onClose();
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan banner. Silakan periksa kembali formulir.';
      toast.error(message);
    }
  };

  // Status loading gabungan dari mutasi buat maupun ubah banner
  const isPending = createMutation.isPending || updateMutation.isPending;

  // Data target event/film untuk melengkapi informasi pada komponen live preview
  const foundTargetEventForPreview =
    linkType === 'event' && eventId ? events.find((e) => e.id === Number(eventId)) : null;
  const foundTargetMovieForPreview =
    linkType === 'movie' && movieId ? movies.find((m) => m.id === Number(movieId)) : null;
  const previewFallbackSubtitle =
    foundTargetEventForPreview?.synopsis_short ||
    (foundTargetMovieForPreview as unknown as { synopsis?: string })?.synopsis ||
    '';

  // Memoisasi judul target tautan yang sedang dipilih pada dropdown atau input URL
  const selectedTargetTitle = React.useMemo(() => {
    if (linkType === 'event') {
      const foundEvent = events.find((e) => e.id === Number(eventId));
      return foundEvent ? foundEvent.title : '';
    }
    if (linkType === 'movie') {
      const foundMovie = movies.find((m) => m.id === Number(movieId));
      return foundMovie ? foundMovie.title : '';
    }
    return targetUrl;
  }, [linkType, eventId, movieId, targetUrl, events, movies]);

  // Nilai teks pratinjau yang ditampilkan di panel BannerLivePreview sebelah kanan
  const resolvedPreviewTitle = isSpotlight
    ? title || selectedTargetTitle || 'Pilih Karya Terkait'
    : hasOverlay
      ? title || selectedTargetTitle || 'Judul Banner Promosi'
      : title || 'Banner Image';

  const resolvedPreviewSubtitle = isSpotlight
    ? subtitle ||
      previewFallbackSubtitle ||
      'Sinopsis dan deskripsi karya akan tersinkronisasi otomatis dari database.'
    : hasOverlay
      ? subtitle || previewFallbackSubtitle || ''
      : '';

  const resolvedPreviewBadge = isSpotlight ? '' : hasOverlay ? badgeText : '';

  // Objek payload sementara yang dikirimkan ke BannerLivePreview
  const currentPayload: CreateBannerPayload = {
    title: resolvedPreviewTitle,
    subtitle: resolvedPreviewSubtitle,
    badge_text: resolvedPreviewBadge,
    age_rating: isSpotlight && ageRating ? ageRating : null,
    genre: isSpotlight && genre ? genre : null,
    release_year: isSpotlight && releaseYear ? Number(releaseYear) : null,
    duration_minutes: isSpotlight && durationMinutes ? Number(durationMinutes) : null,
    image_url: imageUrl,
    display_mode: displayMode,
    link_type: isSpotlight ? (linkType === 'movie' ? 'movie' : 'event') : linkType,
    movie_id: movieId ? Number(movieId) : null,
    event_id: eventId ? Number(eventId) : null,
    target_url: !isSpotlight && linkType === 'url' ? targetUrl : '',
    button_text: hasOverlay ? buttonText : '',
    order_priority: Number(orderPriority) || 1,
    is_active: isActive,
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal Dialog */}
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-neutral-800 bg-vercel-card shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 bg-vercel-elevated px-6 py-4">
          <div className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-blue-400" />
            <h2 className="font-display text-base font-bold text-white">
              {isEditing
                ? `Edit Banner: ${bannerToEdit?.title || 'Slide'}`
                : 'Tambah Banner Beranda Baru'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body: Split 2 Kolom (Form & Live Preview) */}
        <div data-lenis-prevent className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Form Column */}
            <form id="banner-form" onSubmit={handleSubmit} className="space-y-4">
              {/* Mode Tampilan Switch (3 Pilihan: Sorotan, Rich Content, Image Only) */}
              <div>
                <label className="block text-xs font-semibold text-neutral-300">
                  Mode Tampilan Slide
                </label>
                <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  <button
                    type="button"
                    onClick={() => handleDisplayModeSelect('spotlight')}
                    className={`rounded-xl border p-2.5 text-left text-xs font-semibold transition ${
                      isSpotlight
                        ? 'border-blue-500/50 bg-blue-500/10 text-blue-400 ring-1 ring-blue-500/30'
                        : 'border-neutral-800 bg-vercel-elevated text-neutral-400 hover:border-neutral-700 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="block text-white">Sorotan</span>
                      <span className="py-0.2 rounded bg-blue-500/20 px-1 text-[8px] font-semibold text-blue-300">
                        Film & Event
                      </span>
                    </div>
                    <span className="mt-0.5 block text-[10px] font-normal text-neutral-400">
                      Otomatis dari database film / event
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDisplayModeSelect('rich_content')}
                    className={`rounded-xl border p-2.5 text-left text-xs font-semibold transition ${
                      displayMode === 'rich_content'
                        ? 'border-sinemus-blue/50 bg-sinemus-blue/10 text-sinemus-blue-light ring-1 ring-sinemus-blue/30'
                        : 'border-neutral-800 bg-vercel-elevated text-neutral-400 hover:border-neutral-700 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="block text-white">Rich Content</span>
                      <span className="py-0.2 rounded bg-sinemus-blue/20 px-1 text-[8px] font-semibold text-sinemus-blue-light">
                        Promo
                      </span>
                    </div>
                    <span className="mt-0.5 block text-[10px] font-normal text-neutral-400">
                      Judul, promo & CTA (tanpa usia/genre)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDisplayModeSelect('image_only')}
                    className={`rounded-xl border p-2.5 text-left text-xs font-semibold transition ${
                      isImageOnly
                        ? 'border-neutral-400/50 bg-white/5 text-white ring-1 ring-neutral-400/30'
                        : 'border-neutral-800 bg-vercel-elevated text-neutral-400 hover:border-neutral-700 hover:text-white'
                    }`}
                  >
                    <span className="block text-white">Image Only (16:9)</span>
                    <span className="mt-0.5 block text-[10px] font-normal text-neutral-400">
                      Gambar penuh tanpa overlay teks
                    </span>
                  </button>
                </div>
              </div>

              {/* Upload Gambar Banner Landscape 16:9 */}
              <div>
                <CloudflareImageUpload
                  label="Gambar Banner Landscape (16:9)"
                  aspectRatio="16:9"
                  required
                  value={imageUrl || null}
                  onChange={(url) => setImageUrl(url || '')}
                  recommendedDimensions="1920 × 1080 px"
                  assetType="banner"
                  helperText="Unggah gambar landscape rasio 16:9 (maks 5 MB). Mendukung drag & drop atau URL."
                />
              </div>

              {/* Tipe Link & Target Item */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Arah Tujuan Link
                  </label>
                  <select
                    value={linkType}
                    onChange={(e) => {
                      const newType = e.target.value as 'event' | 'movie' | 'url';
                      setLinkType(newType);
                      if (newType === 'event') {
                        setButtonText('Pesan Tiket Sekarang');
                      } else if (newType === 'movie') {
                        setButtonText('Sewa Film Sekarang');
                      } else {
                        setButtonText('Lihat Detail');
                      }
                    }}
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                  >
                    <option value="event">Event Penayangan Bioskop</option>
                    <option value="movie">Film VoD Streaming</option>
                    {!isSpotlight && <option value="url">URL Eksternal Bebas</option>}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    {linkType === 'movie'
                      ? 'Pilih Film Terkait'
                      : linkType === 'event'
                        ? 'Pilih Event Terkait'
                        : 'URL Target'}
                  </label>

                  {linkType === 'movie' ? (
                    <select
                      value={movieId}
                      onChange={(e) => handleMovieSelect(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                    >
                      <option value="">-- Pilih Film Katalog --</option>
                      {movies.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.title} ({m.release_year})
                        </option>
                      ))}
                    </select>
                  ) : linkType === 'event' ? (
                    <select
                      value={eventId}
                      onChange={(e) => handleEventSelect(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                    >
                      <option value="">-- Pilih Event Bioskop --</option>
                      {events.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.title}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type="url"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none focus:border-blue-500"
                    />
                  )}
                </div>
              </div>

              {/* Mode Sorotan: Pengaturan Tombol Aksi (CTA) */}
              {isSpotlight && (
                <div className="rounded-xl border border-neutral-800/80 bg-vercel-canvas p-3.5">
                  <label className="block text-xs font-semibold text-neutral-300">
                    Label Tombol CTA
                  </label>
                  <input
                    type="text"
                    value={buttonText}
                    onChange={(e) => setButtonText(e.target.value)}
                    placeholder={
                      linkType === 'event' ? 'Pesan Tiket Sekarang' : 'Sewa Film Sekarang'
                    }
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3 py-2 text-xs text-white placeholder-neutral-500 outline-none focus:border-blue-500"
                  />
                  <span className="mt-1 block text-[10px] text-neutral-500">
                    Tombol aksi penonton pada carousel beranda.
                  </span>
                </div>
              )}

              {/* Mode Rich Content: Input Judul, Subtitle, Badge, CTA */}
              {displayMode === 'rich_content' && (
                <div className="space-y-3 rounded-xl border border-neutral-800/80 bg-vercel-canvas p-3.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-semibold text-neutral-300">
                      Tipografi & Konten Promosi
                    </label>
                    <span className="rounded bg-sinemus-blue/20 px-1.5 py-0.5 text-[8px] font-semibold text-sinemus-blue-light">
                      Rich Content
                    </span>
                  </div>

                  {/* Judul Banner */}
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-300">
                      Judul Slide Utama <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Contoh: PROMO SPESIAL AKHIR PEKAN"
                      className="mt-1 w-full rounded-lg border border-neutral-800 bg-vercel-elevated px-3 py-1.5 font-display text-xs font-bold text-white placeholder-neutral-500 outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Subtitle / Sinopsis Pendek */}
                  <div>
                    <label className="block text-[11px] font-semibold text-neutral-300">
                      Subjudul / Deskripsi Singkat
                    </label>
                    <textarea
                      rows={2}
                      value={subtitle}
                      onChange={(e) => setSubtitle(e.target.value)}
                      placeholder="Teks keterangan singkat promosi..."
                      className="mt-1 w-full rounded-lg border border-neutral-800 bg-vercel-elevated px-3 py-1.5 text-xs text-white placeholder-neutral-500 outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Badge Text & Button Text */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-300">
                        Teks Badge Promosi
                      </label>
                      <input
                        type="text"
                        value={badgeText}
                        onChange={(e) => setBadgeText(e.target.value.toUpperCase())}
                        placeholder="Contoh: PROMO SPESIAL"
                        className="mt-1 w-full rounded-lg border border-neutral-800 bg-vercel-elevated px-3 py-1.5 text-xs uppercase text-white placeholder-neutral-500 outline-none focus:border-blue-500"
                      />
                      <span className="mt-1 block text-[10px] text-neutral-500">
                        Tag di sudut kiri atas banner.
                      </span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-neutral-300">
                        Label Tombol CTA
                      </label>
                      <input
                        type="text"
                        value={buttonText}
                        onChange={(e) => setButtonText(e.target.value)}
                        placeholder="Contoh: Klaim Promo"
                        className="mt-1 w-full rounded-lg border border-neutral-800 bg-vercel-elevated px-3 py-1.5 text-xs text-white placeholder-neutral-500 outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Prioritas Urutan & Status */}
              <div className="grid grid-cols-2 items-center gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Prioritas Urutan Slide
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={orderPriority}
                    onChange={(e) => setOrderPriority(Number(e.target.value))}
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3 py-2 text-xs text-white outline-none focus:border-blue-500"
                  />
                </div>

                <div className="flex items-center gap-2 pt-5">
                  <input
                    type="checkbox"
                    id="is_active_banner"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 rounded border-neutral-700 bg-neutral-900 text-blue-600 focus:ring-blue-500"
                  />
                  <label htmlFor="is_active_banner" className="text-xs text-neutral-300">
                    Tampilkan di Beranda
                  </label>
                </div>
              </div>
            </form>

            {/* Live Preview Column */}
            <div className="flex flex-col justify-start">
              <BannerLivePreview
                banner={currentPayload}
                targetTitle={selectedTargetTitle}
                className="sticky top-0"
              />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="flex items-center justify-end gap-2.5 border-t border-neutral-800 bg-vercel-elevated px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            disabled={isPending}
            className="rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2 text-xs font-semibold text-neutral-300 transition hover:bg-neutral-700 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            form="banner-form"
            disabled={isPending}
            className="inline-flex items-center gap-1.5 rounded-xl bg-sinemus-blue px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sinemus-blue-hover active:scale-[0.98] disabled:opacity-50"
          >
            {isPending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            <span>{isEditing ? 'Simpan Slide' : 'Terbitkan Slide'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Wrapper komponen BannerFormModal yang merender isi modal hanya saat isOpen bernilai true.
 * Key berdasarkan ID banner memastikan state formulir di-reset bersih setiap pergantian item.
 */
export function BannerFormModal(props: BannerFormModalProps): React.JSX.Element | null {
  if (!props.isOpen) return null;
  return <BannerFormModalContent key={props.bannerToEdit?.id ?? 'new'} {...props} />;
}
