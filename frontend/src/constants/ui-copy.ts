/**
 * Konstanta Teks Antarmuka Statis (`ui-copy.ts`)
 * Static UI Copy Constants (SSOT):
 * Acuan baku seluruh teks tampilan statis, label tombol, panduan, disclaimer, dan alert
 * agar konsisten di seluruh domain fitur aplikasi Sinemus.
 */

/**
 * Objek konstanta read-only berisi kamus salinan teks UI yang dikelompokkan per domain fitur.
 */
export const UI_COPY = {
  // ==========================================
  // 1. AUTENTIKASI & PROFIL PENGGUNA
  // ==========================================
  /** Teks modal masuk Google, pemberitahuan penguncian WhatsApp, dan kelengkapan profil */
  AUTH: {
    LOGIN_MODAL_TITLE: 'Masuk ke Sinemus',
    LOGIN_MODAL_SUBTITLE:
      'Nikmati penayangan film indie eksklusif dan pesan tiket bioskop komunitas dalam satu platform.',
    GOOGLE_BUTTON: 'Lanjutkan dengan Google',
    TERMS_NOTICE:
      'Dengan masuk, Anda menyetujui Syarat & Ketentuan serta Kebijakan Privasi Sinemus Indonesia.',
    PHONE_LOCK_NOTICE:
      'Nomor WhatsApp hanya dapat diisi satu kali dan akan terkunci permanen untuk verifikasi kepemilikan tiket Anda.',
    PROFILE_COMPLETE_TITLE: 'Lengkapi Data Profil Anda',
    PROFILE_COMPLETE_SUBTITLE:
      'Data ini diperlukan untuk penerbitan e-tiket resmi dan validasi rating usia penonton.',
  },

  // ==========================================
  // 2. DENAH KURSI & SEAT MAP (EVENTS)
  // ==========================================
  /** Label layar auditorium, legenda status kursi, dan pesan batas maksimal pilihan kursi */
  SEAT_MAP: {
    SCREEN_LABEL: 'LAYAR BIOSKOP / AUDITORIUM',
    LEGEND_AVAILABLE: 'Tersedia',
    LEGEND_SELECTED: 'Dipilih',
    LEGEND_BOOKED: 'Terjual',
    LEGEND_LOCKED: 'Sedang Dipesan',
    MAX_SEAT_WARNING: 'Batas maksimal pembelian adalah 6 kursi per transaksi.',
    SELECT_SEAT_PROMPT: 'Silakan pilih minimal 1 kursi pada denah.',
    DRAWER_TRIGGER_BUTTON: 'Detail Lengkap & Aturan ▾',
  },

  // ==========================================
  // 3. CHECKOUT, PROMO, & PEMBAYARAN MIDTRANS
  // ==========================================
  /** Teks ringkasan pembayaran, timer kunci transaksi, voucher promo, dan gateway Midtrans */
  CHECKOUT: {
    MODAL_TITLE: 'Ringkasan Pembayaran',
    COUNTDOWN_LABEL: 'Selesaikan pembayaran dalam:',
    VOUCHER_PLACEHOLDER: 'Punya kode promo? Masukkan di sini',
    VOUCHER_APPLY_BUTTON: 'Terapkan',
    VOUCHER_APPLIED_SUCCESS: 'Kode promo berhasil diterapkan!',
    PAY_BUTTON: 'Bayar Sekarang',
    PAYMENT_PROCESSING: 'Menghubungkan ke Gateway Pembayaran...',
    SNAP_POPUP_NOTICE: 'Jendela pembayaran aman akan terbuka secara otomatis.',
  },

  // ==========================================
  // 5. TIKET SAYA & VOD STREAMING
  // ==========================================
  /** Teks tab tiket, status check-in/kedaluwarsa, modal QR e-tiket, dan empty state */
  TICKETS: {
    TAB_UPCOMING: 'Tiket Mendatang',
    TAB_PAST: 'Riwayat Tiket',
    DOWNLOAD_TICKET_PDF: 'Unduh E-Tiket Resmi (PDF)',
    DOWNLOAD_QR_IMAGE: 'Simpan Gambar QR',
    STATUS_CHECKED_IN: 'Sudah Masuk',
    STATUS_ACTIVE: 'Tiket Aktif',
    STATUS_PAST: 'Riwayat',
    STATUS_EXPIRED: 'Lewat Jadwal',
    GATE_NOTICE_ACTIVE: 'Tunjukkan QR Code ke petugas gerbang venue saat memasuki auditorium.',
    GATE_NOTICE_CHECKED_IN: 'Tiket sudah digunakan. Selamat menikmati pemutaran film!',
    GATE_NOTICE_EXPIRED: 'Sesi penayangan telah berakhir. Tiket sudah tidak dapat digunakan.',
    CHECKED_IN_MODAL_TITLE: 'Tiket Telah Digunakan',
    CHECKED_IN_MODAL_DESC: 'E-tiket ini telah berhasil dipindai oleh petugas di pintu masuk venue.',
    EXPIRED_MODAL_TITLE: 'Screening Telah Berakhir',
    EXPIRED_MODAL_DESC:
      'Jadwal pemutaran film telah selesai. Tiket ini tidak sempat dipindai saat acara berlangsung dan masa berlakunya telah berakhir.',
    EXPIRED_MODAL_NOTICE: 'E-tiket ini disimpan sebagai arsip bukti riwayat transaksi resmi Anda.',
    BTN_VIEW_QR: 'Tampilkan QR',
    BTN_VIEW_PASS: 'Lihat Tiket',
    EMPTY_TICKETS: 'Anda belum memiliki tiket pemutaran fisik.',
    EMPTY_STATE_ALL_TITLE: 'Belum Ada Tiket',
    EMPTY_STATE_ALL_DESC:
      'Anda belum memiliki riwayat transaksi tiket event screening reguler maupun General Admission.',
    EMPTY_STATE_UPCOMING_TITLE: 'Tidak Ada Jadwal Mendatang',
    EMPTY_STATE_UPCOMING_DESC:
      'Anda belum memiliki tiket event yang akan datang. Temukan jadwal screening menarik sekarang!',
    EMPTY_STATE_PAST_TITLE: 'Belum Ada Riwayat Pemutaran',
    EMPTY_STATE_PAST_DESC_ACTIVE:
      'Tiket Anda saat ini masih aktif dan belum selesai ditonton. Tiket yang sudah selesai tayang atau sudah discan di pintu masuk akan tersimpan di sini.',
    EMPTY_STATE_PAST_DESC_EMPTY:
      'Belum ada pemutaran film yang telah Anda hadiri. Riwayat tiket yang sudah selesai tayang akan tersimpan rapi di sini.',
    EMPTY_STATE_BTN_EXPLORE: 'Cari Jadwal Screening',
    EMPTY_STATE_BTN_VIEW_UPCOMING: 'Lihat Tiket Mendatang',
  },

  /** Teks khusus fitur sewa dan akses pemutaran film Video-on-Demand (VoD) */
  VOD: {
    TAB_MY_MOVIES: 'Film Saya',
    RENT_BUTTON: 'Akses Film',
    REMAINING_TIME_LABEL: 'Masa Akses Nonton:',
    EXPIRED_NOTICE: 'Masa akses menonton film telah berakhir.',
    EMPTY_VOD: 'Belum ada koleksi film aktif.',
  },

  // ==========================================
  // 6. PESAN UMUM & FEEDBACK SISTEM
  // ==========================================
  /** Teks tombol aksi umum, notifikasi salin, status memuat, dan fallback error generik */
  COMMON: {
    BUTTON_CLOSE: 'Tutup',
    BUTTON_BACK: 'Kembali',
    BUTTON_CONFIRM: 'Mengerti & Lanjutkan',
    BUTTON_COPY: 'Salin',
    COPIED_SUCCESS: 'Berhasil disalin!',
    ERROR_GENERAL: 'Terjadi kendala pada sistem. Silakan coba beberapa saat lagi.',
    LOADING: 'Memuat data...',
  },
} as const;
