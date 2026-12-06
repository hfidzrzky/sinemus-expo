/**
 * @file index.ts
 * Berkas ini mendefinisikan antarmuka tipe data TypeScript untuk komponen SinemusCinemaPlayer dan sub-komponennya.
 */

/**
 * Representasi satu varian track resolusi video yang diekstrak dari manifest Shaka Player.
 */
export interface ResolutionTrack {
  /** ID unik varian track dari Shaka Player */
  id: number;
  /** Tinggi resolusi vertikal video dalam piksel (misal: 1080, 720, 480) */
  height: number;
  /** Lebar resolusi horizontal video dalam piksel */
  width: number;
  /** Bitrate/bandwidth aliran video dalam bit per detik */
  bandwidth: number;
  /** Label resolusi yang mudah dibaca pengguna (misal: "1080p") */
  label: string;
  /** Menandakan apakah track resolusi ini sedang aktif diputar */
  active: boolean;
}

/**
 * Struktur state untuk umpan balik visual animasi lompat waktu (seek) maju atau mundur.
 */
export interface SeekFeedbackState {
  /** Arah lompatan waktu: mundur atau maju */
  direction: 'backward' | 'forward';
  /** Akumulasi jumlah detik lompatan yang ditampilkan ke pengguna */
  seconds: number;
  /** Kunci unik berbasis timestamp untuk memicu ulang animasi setiap kali tap beruntun */
  key: number;
}

/**
 * Properti (props) utama untuk komponen pemutar video SinemusCinemaPlayer.
 */
export interface SinemusCinemaPlayerProps {
  /** Manifest URL HLS (.m3u8) langsung dari Cloudflare Stream */
  manifestUrl?: string | null;
  /** Cloudflare Stream Video UID */
  videoUid?: string | null;
  /** RS256 Signed JWT Token jika video berbayar / privat */
  signedToken?: string | null;
  /** Judul film untuk header di pojok kiri atas */
  title: string;
  /** Putar otomatis saat player siap */
  autoplay?: boolean;
  /** Callback saat tombol back di pojok kiri atas diklik */
  onBack?: () => void;
  /** Callback saat terjadi galat pemutaran */
  onError?: (error: Error) => void;
  /** Class CSS styling tambahan untuk container */
  className?: string;
  /** Apakah konten merupakan film penuh berbayar */
  isVoD?: boolean;
  /** Watermark teks anti-piracy di pojok kanan bawah */
  watermarkText?: string;
  /** Elemen badge di pojok kanan atas (misal countdown sewa) */
  topRightBadge?: React.ReactNode;
}
