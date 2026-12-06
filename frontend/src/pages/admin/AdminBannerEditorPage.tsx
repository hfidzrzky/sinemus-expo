/**
 * Halaman editor slide banner beranda admin (AdminBannerEditorPage).
 * Mendukung tiga mode tampilan slide (Sorotan/Spotlight, Rich Content, dan Image Only),
 * pengisian otomatis metadata saat menautkan ke Film VoD atau Event Bioskop, unggah gambar 16:9,
 * serta pratinjau langsung tampilan Hero Carousel secara real-time.
 */

// React hooks untuk ref kontainer dan state form slide banner
import React, { useRef, useState } from 'react';
// Ikon navigasi kembali, spinner loading, dan simpan slide
import { ArrowLeft, Loader2, Save } from 'lucide-react';
// Notifikasi toast untuk validasi dan hasil penyimpanan slide banner
import { toast } from 'sonner';
// Query daftar banner, film, event, mutasi create/update banner, live preview, upload Cloudflare, dan tipe data banner
import {
  useAdminBannersQuery,
  useCreateBannerMutation,
  useUpdateBannerMutation,
  useAdminMoviesQuery,
  useAdminEventsQuery,
  BannerLivePreview,
  CloudflareImageUpload,
  type AdminBannerItem,
  type AdminBannerDisplayMode,
  type CreateBannerPayload,
} from '@/features/admin';
// Hook animasi scroll reveal
import { useScrollReveal } from '@/hooks';

// Kontrak properti komponen AdminBannerEditorPage
export interface AdminBannerEditorPageProps {
  /** ID banner yang akan disunting (opsional: jika tidak tersedia maka masuk mode tambah baru) */
  bannerId?: number;
  /** Callback navigasi internal SPA kembali ke manajemen banner */
  onNavigate: (path: string) => void;
}

// Komponen pembungkus halaman AdminBannerEditorPage yang menyiapkan data banner, film, dan event
export function AdminBannerEditorPage({
  bannerId,
  onNavigate,
}: AdminBannerEditorPageProps): React.JSX.Element {
  // Penanda apakah editor sedang menyunting banner yang sudah ada
  const isEditing = Boolean(bannerId);

  // Mengambil daftar banner, film, dan event untuk referensi pemilihan target slide
  const { data: banners = [], isLoading: isLoadingBanners } = useAdminBannersQuery();
  const { data: movies = [], isLoading: isLoadingMovies } = useAdminMoviesQuery();
  const { data: events = [], isLoading: isLoadingEvents } = useAdminEventsQuery();

  // Mencari entri banner yang akan disunting berdasarkan bannerId
  const bannerToEdit = isEditing ? banners.find((b) => b.id === bannerId) || null : null;

  return (
    <AdminBannerEditorForm
      key={bannerToEdit?.id ?? (isEditing ? 'loading' : 'new')}
      bannerToEdit={bannerToEdit}
      isEditing={isEditing}
      isLoadingBanner={isEditing && isLoadingBanners && !bannerToEdit}
      totalExistingBanners={banners.length}
      movies={movies}
      events={events}
      isLoadingMovies={isLoadingMovies}
      isLoadingEvents={isLoadingEvents}
      onNavigate={onNavigate}
    />
  );
}

// Kontrak properti komponen form internal AdminBannerEditorForm
interface AdminBannerEditorFormProps {
  /** Data banner yang disunting atau null saat buat baru */
  bannerToEdit: AdminBannerItem | null;
  /** Penanda mode edit */
  isEditing: boolean;
  /** Penanda data banner sedang dimuat */
  isLoadingBanner: boolean;
  /** Jumlah total banner yang ada untuk menghitung prioritas urutan default */
  totalExistingBanners: number;
  /** Daftar film VoD tersedia sebagai target klik & auto-fill metadata */
  movies: Array<{
    id: number;
    title: string;
    synopsis_short?: string | null;
    synopsis?: string | null;
    age_rating?: string | null;
    genre?: string | string[] | null;
    release_year?: number | null;
    duration_minutes?: number | null;
    backdrop_url?: string | null;
  }>;
  /** Daftar event bioskop tersedia sebagai target klik & auto-fill metadata */
  events: Array<{
    id: number;
    title: string;
    cinema_partner?: string | null;
    city?: string | null;
    age_rating?: string | null;
    genre?: string | string[] | null;
    release_year?: number | null;
    duration_minutes?: number | null;
    synopsis_short?: string | null;
    backdrop_url?: string | null;
  }>;
  /** Status loading daftar film */
  isLoadingMovies: boolean;
  /** Status loading daftar event */
  isLoadingEvents: boolean;
  /** Callback navigasi kembali ke halaman manajemen banner */
  onNavigate: (path: string) => void;
}

// Komponen form editor dan live preview sticky untuk slide banner beranda
function AdminBannerEditorForm({
  bannerToEdit,
  isEditing,
  isLoadingBanner,
  totalExistingBanners,
  movies,
  events,
  isLoadingMovies,
  isLoadingEvents,
  onNavigate,
}: AdminBannerEditorFormProps): React.JSX.Element {
  // State judul utama slide banner
  const [title, setTitle] = useState(bannerToEdit ? bannerToEdit.title : '');
  // State deskripsi singkat / subjudul slide banner
  const [subtitle, setSubtitle] = useState(bannerToEdit ? bannerToEdit.subtitle : '');
  // State teks badge promosi melayang untuk mode rich_content
  const [badgeText, setBadgeText] = useState<string>(bannerToEdit?.badge_text || 'PROMO SPESIAL');
  // State rating usia yang tersinkronisasi dari film/event pada mode spotlight
  const [ageRating, setAgeRating] = useState<string>(
    bannerToEdit ? bannerToEdit.age_rating || '' : '13+'
  );
  // State genre yang tersinkronisasi dari film/event pada mode spotlight
  const [genre, setGenre] = useState<string>(bannerToEdit ? bannerToEdit.genre || '' : '');
  // State tahun rilis pada mode spotlight
  const [releaseYear, setReleaseYear] = useState<string | number>(
    bannerToEdit && bannerToEdit.release_year ? bannerToEdit.release_year : new Date().getFullYear()
  );
  // State durasi menit pada mode spotlight
  const [durationMinutes, setDurationMinutes] = useState<string | number>(
    bannerToEdit && bannerToEdit.duration_minutes ? bannerToEdit.duration_minutes : ''
  );
  // State URL gambar banner lanskap 16:9
  const [imageUrl, setImageUrl] = useState(bannerToEdit ? bannerToEdit.image_url : '');
  // State mode tampilan slide ('spotlight', 'rich_content', atau 'image_only')
  const [displayMode, setDisplayMode] = useState<AdminBannerDisplayMode>(
    bannerToEdit ? bannerToEdit.display_mode : 'spotlight'
  );
  // State tipe tautan tujuan saat banner diklik ('event', 'movie', atau 'url')
  const [linkType, setLinkType] = useState<'event' | 'movie' | 'url'>(
    bannerToEdit ? bannerToEdit.link_type : 'event'
  );
  // State ID film VoD yang ditautkan bila linkType === 'movie'
  const [movieId, setMovieId] = useState<number | ''>(
    bannerToEdit && bannerToEdit.movie_id ? bannerToEdit.movie_id : ''
  );
  // State ID event bioskop yang ditautkan bila linkType === 'event'
  const [eventId, setEventId] = useState<number | ''>(
    bannerToEdit && bannerToEdit.event_id ? bannerToEdit.event_id : ''
  );
  // State URL atau path kustom bila linkType === 'url'
  const [targetUrl, setTargetUrl] = useState(
    bannerToEdit ? bannerToEdit.target_url || bannerToEdit.target_identifier || '' : ''
  );
  // State teks tombol Call-To-Action pada banner
  const [buttonText, setButtonText] = useState(
    bannerToEdit ? bannerToEdit.button_text : 'Pesan Tiket Sekarang'
  );
  // State angka prioritas urutan tampil pada carousel
  const [orderPriority, setOrderPriority] = useState(
    bannerToEdit ? bannerToEdit.order_priority : totalExistingBanners + 1
  );
  // State status aktif tampil di beranda publik
  const [isActive, setIsActive] = useState(bannerToEdit ? bannerToEdit.is_active : true);

  // Mutasi untuk membuat slide baru atau memperbarui slide banner eksisting
  const createMutation = useCreateBannerMutation();
  const updateMutation = useUpdateBannerMutation();
  // Referensi elemen root untuk animasi scroll reveal
  const pageRef = useRef<HTMLDivElement>(null);

  // Memicu animasi scroll reveal setelah data banner siap
  useScrollReveal(pageRef, [isLoadingBanner]);

  // Auto-fill saat memilih referensi Film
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

  // Auto-fill saat memilih referensi Event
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

  // Penanda apakah mode yang dipilih adalah varian sorotan karya (spotlight)
  const isSpotlight =
    displayMode === 'spotlight' || displayMode === 'movie_spotlight' || displayMode === 'sorotan';
  // Penanda apakah banner hanya menampilkan gambar penuh tanpa overlay teks
  const isImageOnly = displayMode === 'image_only';
  // Penanda apakah overlay teks dan tombol CTA ditampilkan pada slide
  const hasOverlay = !isImageOnly;

  // Mengubah mode tampilan slide dan menyesuaikan tipe tautan bila pindah ke mode sorotan
  const handleDisplayModeSelect = (mode: AdminBannerDisplayMode) => {
    setDisplayMode(mode);
    const willBeSpotlight =
      mode === 'spotlight' || mode === 'movie_spotlight' || mode === 'sorotan';
    if (willBeSpotlight && linkType === 'url') {
      setLinkType('event');
    }
  };

  // Validasi dan pengiriman payload slide banner baru/edit ke backend
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!imageUrl.trim()) {
      toast.error('Gambar banner wajib diunggah.');
      return;
    }

    if (linkType === 'event' && !eventId) {
      toast.error('Pilih Event Bioskop tujuan.');
      return;
    }
    if (linkType === 'movie' && !movieId) {
      toast.error('Pilih Film VoD tujuan.');
      return;
    }
    if (linkType === 'url' && !targetUrl.trim()) {
      toast.error('Target URL / path tujuan wajib diisi.');
      return;
    }

    const foundTargetEvent =
      linkType === 'event' && eventId ? events.find((e) => e.id === Number(eventId)) : null;
    const foundTargetMovie =
      linkType === 'movie' && movieId ? movies.find((m) => m.id === Number(movieId)) : null;
    const fallbackTitle = foundTargetEvent?.title || foundTargetMovie?.title || '';
    const fallbackSubtitle =
      foundTargetEvent?.synopsis_short ||
      (foundTargetMovie as unknown as { synopsis?: string })?.synopsis ||
      '';

    const resolvedTitle = isSpotlight
      ? title.trim() || fallbackTitle || 'Sorotan Karya'
      : displayMode === 'rich_content'
        ? title.trim() || fallbackTitle
        : title.trim() || 'Banner Image';

    if (displayMode === 'rich_content' && !resolvedTitle) {
      toast.error('Judul banner wajib diisi atau pilih Karya (Film/Event) terkait.');
      return;
    }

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
      target_url: !isSpotlight && linkType === 'url' ? targetUrl.trim() : '',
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
      onNavigate('/admin/banners');
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Gagal menyimpan banner. Silakan periksa kembali formulir.';
      toast.error(message);
    }
  };

  // Status proses pengiriman mutasi create/update sedang berjalan
  const isPending = createMutation.isPending || updateMutation.isPending;

  // Referensi event/film terpilih untuk fallback teks pada pratinjau langsung
  const foundTargetEventForPreview =
    linkType === 'event' && eventId ? events.find((e) => e.id === Number(eventId)) : null;
  const foundTargetMovieForPreview =
    linkType === 'movie' && movieId ? movies.find((m) => m.id === Number(movieId)) : null;
  const previewFallbackSubtitle =
    foundTargetEventForPreview?.synopsis_short ||
    (foundTargetMovieForPreview as unknown as { synopsis?: string })?.synopsis ||
    '';

  // Label judul target tautan yang sedang dipilih untuk ditampilkan di panel live preview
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

  // Judul yang dirender pada komponen pratinjau slide sesuai mode tampilan
  const resolvedPreviewTitle = isSpotlight
    ? title || selectedTargetTitle || 'Pilih Karya Terkait'
    : hasOverlay
      ? title || selectedTargetTitle || 'Judul Banner Promosi'
      : title || 'Banner Image';

  // Subtitle yang dirender pada pratinjau slide sesuai mode tampilan
  const resolvedPreviewSubtitle = isSpotlight
    ? subtitle ||
      previewFallbackSubtitle ||
      'Sinopsis dan deskripsi karya akan tersinkronisasi otomatis dari database.'
    : hasOverlay
      ? subtitle || previewFallbackSubtitle || ''
      : '';

  // Teks badge promo untuk pratinjau slide
  const resolvedPreviewBadge = isSpotlight ? '' : hasOverlay ? badgeText : '';

  // Payload terstruktur yang disalurkan ke komponen BannerLivePreview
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

  // Tampilan loading saat data banner edit belum selesai dimuat
  if (isLoadingBanner) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    );
  }

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Header Halaman & Navigasi */}
      <div
        data-reveal
        className="flex flex-col gap-4 border-b border-neutral-800 pb-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => onNavigate('/admin/banners')}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-neutral-800 bg-vercel-card text-neutral-400 transition hover:bg-neutral-800 hover:text-white"
            title="Kembali ke Daftar Banner"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="font-display text-xl font-extrabold text-white sm:text-2xl">
              {isEditing
                ? `Edit: ${bannerToEdit?.title || 'Slide Banner'}`
                : 'Tambah Banner Beranda'}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => onNavigate('/admin/banners')}
            disabled={isPending}
            className="rounded-xl border border-neutral-700 bg-neutral-800 px-4 py-2.5 text-xs font-semibold text-neutral-300 transition hover:bg-neutral-700 disabled:opacity-50"
          >
            Batal
          </button>
          <button
            type="submit"
            form="banner-editor-form"
            disabled={isPending}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0066FF] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-blue-600 disabled:opacity-50"
          >
            {isPending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{isEditing ? 'Simpan Slide' : 'Terbitkan Slide'}</span>
          </button>
        </div>
      </div>

      {/* Grid Konten: 2 Kolom di Desktop (Formulir & Live Preview Sticky), 1 Kolom di Mobile */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Formulir Pengaturan Banner (Kolom Kiri - 7 Kolom) */}
        <div data-reveal className="lg:col-span-7">
          <form
            id="banner-editor-form"
            onSubmit={handleSubmit}
            className="space-y-6 rounded-2xl border border-neutral-800 bg-vercel-card p-5 sm:p-6"
          >
            {/* Mode Tampilan Switch (3 Pilihan: Sorotan, Rich Content, Image Only) */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400">
                Mode Tampilan Slide
              </label>
              <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => handleDisplayModeSelect('spotlight')}
                  className={`rounded-xl border p-3 text-left transition ${
                    isSpotlight
                      ? 'border-blue-500 bg-blue-500/10 text-white shadow-sm ring-1 ring-blue-500/50'
                      : 'border-neutral-800 bg-vercel-elevated text-neutral-400 hover:border-neutral-700 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="block text-xs font-bold text-blue-400">Sorotan</span>
                    <span className="rounded bg-blue-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-blue-300">
                      Film & Event
                    </span>
                  </div>
                  <span className="mt-1 block text-[11px] leading-relaxed text-neutral-400">
                    Otomatis mengambil judul, sinopsis, badge, dan metadata sinematik langsung dari
                    karya.
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDisplayModeSelect('rich_content')}
                  className={`rounded-xl border p-3 text-left transition ${
                    displayMode === 'rich_content'
                      ? 'border-sinemus-blue bg-sinemus-blue/10 text-white shadow-sm ring-1 ring-sinemus-blue/50'
                      : 'border-neutral-800 bg-vercel-elevated text-neutral-400 hover:border-neutral-700 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="block text-xs font-bold text-sinemus-blue-light">
                      Rich Content
                    </span>
                    <span className="rounded bg-sinemus-blue/20 px-1.5 py-0.5 text-[9px] font-semibold text-sinemus-blue-light">
                      Promo
                    </span>
                  </div>
                  <span className="mt-1 block text-[11px] leading-relaxed text-neutral-400">
                    Menampilkan judul, subtitle, badge promosi, dan CTA (tanpa usia, genre, dan
                    tahun).
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => handleDisplayModeSelect('image_only')}
                  className={`rounded-xl border p-3 text-left transition ${
                    isImageOnly
                      ? 'border-neutral-400 bg-white/5 text-white shadow-sm ring-1 ring-neutral-400/50'
                      : 'border-neutral-800 bg-vercel-elevated text-neutral-400 hover:border-neutral-700 hover:text-white'
                  }`}
                >
                  <span className="block text-xs font-bold text-neutral-200">Image Only</span>
                  <span className="mt-1 block text-[11px] leading-relaxed text-neutral-400">
                    Banner grafis penuh 16:9 yang sudah memiliki tipografi/artwork terpadu tanpa
                    overlay teks.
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
                helperText="Unggah gambar landscape resmi rasio 16:9 (maks 5 MB). Mendukung drag & drop berkas atau input URL langsung."
              />
            </div>

            {/* Hubungkan ke Film / Event (Aksi Navigasi) */}
            <div className="space-y-4 rounded-xl border border-neutral-800/80 bg-vercel-canvas p-4">
              <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400">
                Target Klik & Integrasi Data
              </label>

              <div>
                <label className="block text-xs font-semibold text-neutral-300">
                  Tipe Tujuan Klik
                </label>
                <div className={`mt-1.5 grid ${isSpotlight ? 'grid-cols-2' : 'grid-cols-3'} gap-2`}>
                  {(isSpotlight
                    ? (['event', 'movie'] as const)
                    : (['event', 'movie', 'url'] as const)
                  ).map((type) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setLinkType(type)}
                      className={`rounded-lg border py-2 text-xs font-semibold transition ${
                        linkType === type
                          ? 'border-blue-500 bg-blue-500/10 text-blue-400'
                          : 'border-neutral-800 bg-vercel-elevated text-neutral-400 hover:text-white'
                      }`}
                    >
                      {type === 'event'
                        ? 'Event Bioskop'
                        : type === 'movie'
                          ? 'Film VoD'
                          : 'URL Kustom'}
                    </button>
                  ))}
                </div>
              </div>

              {linkType === 'event' && (
                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Pilih Event Bioskop Tujuan
                  </label>
                  <select
                    value={eventId}
                    onChange={(e) => handleEventSelect(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3.5 py-2.5 text-xs text-white outline-none transition focus:border-blue-500"
                  >
                    <option value="">-- Pilih Event Bioskop --</option>
                    {isLoadingEvents ? (
                      <option disabled>Memuat daftar event...</option>
                    ) : (
                      events.map((ev) => (
                        <option key={ev.id} value={ev.id}>
                          {ev.title} {ev.city ? `(${ev.city})` : ''}
                        </option>
                      ))
                    )}
                  </select>
                  <span className="mt-1 block text-[11px] text-neutral-500">
                    Memilih event akan otomatis menyinkronkan judul, sinopsis, badge, dan metadata.
                  </span>
                </div>
              )}

              {linkType === 'movie' && (
                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Pilih Film VoD Tujuan
                  </label>
                  <select
                    value={movieId}
                    onChange={(e) => handleMovieSelect(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3.5 py-2.5 text-xs text-white outline-none transition focus:border-blue-500"
                  >
                    <option value="">-- Pilih Film VoD --</option>
                    {isLoadingMovies ? (
                      <option disabled>Memuat daftar film...</option>
                    ) : (
                      movies.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.title} {m.release_year ? `(${m.release_year})` : ''}
                        </option>
                      ))
                    )}
                  </select>
                  <span className="mt-1 block text-[11px] text-neutral-500">
                    Memilih film akan otomatis menyinkronkan judul, sinopsis, usia, genre, dan tahun
                    rilis.
                  </span>
                </div>
              )}

              {!isSpotlight && linkType === 'url' && (
                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Target URL / Path Tujuan
                  </label>
                  <input
                    type="text"
                    value={targetUrl}
                    onChange={(e) => setTargetUrl(e.target.value)}
                    placeholder="https://... atau /events/slug"
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 outline-none transition focus:border-blue-500"
                  />
                </div>
              )}
            </div>

            {/* Mode Sorotan: Pengaturan Tombol Aksi (CTA) */}
            {isSpotlight && (
              <div className="rounded-xl border border-neutral-800/80 bg-vercel-canvas p-4">
                <label className="block text-xs font-semibold text-neutral-300">
                  Teks Tombol Aksi (CTA)
                </label>
                <input
                  type="text"
                  value={buttonText}
                  onChange={(e) => setButtonText(e.target.value)}
                  placeholder={linkType === 'event' ? 'Pesan Tiket Sekarang' : 'Sewa Film Sekarang'}
                  className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 outline-none transition focus:border-blue-500"
                />
                <span className="mt-1 block text-[11px] text-neutral-500">
                  Label tombol aksi pada pratinjau carousel beranda publik.
                </span>
              </div>
            )}

            {/* Mode Rich Content: Input Judul, Badge, Subtitle, dan CTA */}
            {displayMode === 'rich_content' && (
              <div className="space-y-4 rounded-xl border border-neutral-800/80 bg-vercel-canvas p-4">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold uppercase tracking-wider text-neutral-400">
                    Tipografi & Konten Promosi
                  </label>
                  <span className="rounded bg-sinemus-blue/20 px-2 py-0.5 text-[10px] font-semibold text-sinemus-blue-light">
                    Mode Rich Content
                  </span>
                </div>

                {/* Judul & Badge */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300">
                      Judul Banner <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Contoh: Promo Spesial Akhir Pekan"
                      className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 outline-none transition focus:border-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-neutral-300">
                      Teks Badge Promo
                    </label>
                    <input
                      type="text"
                      value={badgeText}
                      onChange={(e) => setBadgeText(e.target.value)}
                      placeholder="Contoh: DISKON EKSKLUSIF"
                      className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 outline-none transition focus:border-blue-500"
                    />
                    <span className="mt-1 block text-[11px] text-neutral-500">
                      Ditampilkan sebagai tag melayang di sudut kiri atas banner penonton.
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Deskripsi Ringkas (Subtitle)
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="Contoh: Dapatkan voucher sewa film hingga 50% untuk film pilihan."
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 outline-none transition focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300">
                    Teks Tombol Aksi (CTA)
                  </label>
                  <input
                    type="text"
                    value={buttonText}
                    onChange={(e) => setButtonText(e.target.value)}
                    placeholder="Contoh: Klaim Promo Sekarang"
                    className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 outline-none transition focus:border-blue-500"
                  />
                </div>
              </div>
            )}

            {/* Prioritas & Status Aktif */}
            <div className="grid grid-cols-1 gap-4 border-t border-neutral-800 pt-2 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-neutral-300">
                  Prioritas Urutan Slide (Urutan Tampil)
                </label>
                <input
                  type="number"
                  min={1}
                  value={orderPriority}
                  onChange={(e) => setOrderPriority(Number(e.target.value))}
                  className="mt-1.5 w-full rounded-xl border border-neutral-800 bg-vercel-elevated px-3.5 py-2.5 text-xs text-white outline-none transition focus:border-blue-500"
                />
                <span className="mt-1 block text-[11px] text-neutral-500">
                  Angka lebih kecil tampil lebih awal pada carousel.
                </span>
              </div>

              <div className="flex flex-col justify-center pt-2 sm:pt-4">
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    id="is_active_banner_page"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="h-4 w-4 rounded border-neutral-700 bg-neutral-900 text-blue-600 focus:ring-blue-500"
                  />
                  <div>
                    <span className="block text-xs font-semibold text-neutral-200">
                      Tampilkan di Beranda Publik
                    </span>
                    <span className="block text-[11px] text-neutral-400">
                      Aktifkan slide agar langsung dapat dilihat penonton.
                    </span>
                  </div>
                </label>
              </div>
            </div>
          </form>
        </div>

        {/* Live Preview Sticky (Kolom Kanan - 5 Kolom) */}
        <div className="lg:col-span-5">
          <BannerLivePreview banner={currentPayload} targetTitle={selectedTargetTitle} />
        </div>
      </div>
    </div>
  );
}
