/**
 * Komponen panel drawer samping (side drawer) untuk melihat audit detail transaksi pesanan tiket bioskop maupun sewa film VoD.
 */

// Hook React untuk state salin teks, timestamp referensi usia, dan efek keyboard/scroll lock
import React, { useState, useEffect } from 'react';
// Portal React untuk merender drawer langsung ke document.body
import { createPortal } from 'react-dom';
// Ikon Lucide untuk berbagai indikator status, jenis item, data pembeli, pembayaran, dan aksi operasional
import {
  X,
  Copy,
  Check,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Printer,
  Send,
  Lock,
  Ticket,
  Film,
  CreditCard,
  User,
  Tag,
  Loader2,
  Calendar,
  MapPin,
} from 'lucide-react';
// Utilitas notifikasi toast untuk umpan balik penyalinan teks dan pengiriman ulang notifikasi
import { toast } from 'sonner';
// Utilitas pengunci scroll halaman latar belakang saat drawer terbuka
import { acquireBodyScrollLock } from '@/lib/utils';
// Hook query detail pesanan dan mutasi pengiriman ulang notifikasi transaksi admin
import { useAdminOrderDetailQuery, useResendOrderNotificationMutation } from '../../api';

/**
 * Properti komponen OrderDetailDrawer.
 */
export interface OrderDetailDrawerProps {
  /** ID pesanan yang akan ditampilkan detailnya; null jika belum dipilih. */
  orderId: string | null;
  /** Status keterbukaan panel drawer. */
  isOpen: boolean;
  /** Callback untuk menutup panel drawer. */
  onClose: () => void;
}

/**
 * Panel drawer audit detail pesanan beserta aksi kirim ulang tiket dan cetak bukti transaksi.
 */
export function OrderDetailDrawer({
  orderId,
  isOpen,
  onClose,
}: OrderDetailDrawerProps): React.JSX.Element | null {
  // State indikator feedback sementara setelah Order ID berhasil disalin
  const [copiedOrderId, setCopiedOrderId] = useState(false);
  // State indikator feedback sementara setelah ID transaksi payment gateway berhasil disalin
  const [copiedGatewayId, setCopiedGatewayId] = useState(false);
  // Timestamp awal render untuk menghitung usia pembeli secara murni tanpa memanggil Date.now() saat render ulang
  const [currentTimestamp] = useState(() => Date.now());

  // Query detail pesanan admin (aktif hanya ketika drawer terbuka dan orderId tersedia)
  const {
    data: order,
    isLoading,
    isError,
  } = useAdminOrderDetailQuery(orderId, isOpen && Boolean(orderId));

  // Mutasi API untuk mengirim ulang notifikasi e-tiket / bukti transaksi
  const resendMutation = useResendOrderNotificationMutation();

  // Efek untuk mengunci scroll body dan mendengarkan tombol Escape guna menutup drawer
  useEffect(() => {
    if (!isOpen) return;

    const releaseScrollLock = acquireBodyScrollLock();

    // Handler penekanan tombol Escape pada keyboard
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      releaseScrollLock();
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  // Jangan merender drawer jika tertutup atau di lingkungan non-browser (SSR)
  if (!isOpen) return null;
  if (typeof document === 'undefined') return null;

  // Handler menyalin teks Order ID atau ID Transaksi Gateway ke clipboard
  const handleCopy = async (text: string, type: 'order' | 'gateway') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'order') {
        setCopiedOrderId(true);
        window.setTimeout(() => setCopiedOrderId(false), 2000);
        toast.success('Order ID berhasil disalin ke clipboard');
      } else {
        setCopiedGatewayId(true);
        window.setTimeout(() => setCopiedGatewayId(false), 2000);
        toast.success('ID Transaksi berhasil disalin');
      }
    } catch {
      toast.error('Gagal menyalin ke clipboard. Periksa izin browser Anda.');
    }
  };

  // Handler pengiriman ulang notifikasi bukti transaksi dan e-tiket ke kanal pembeli
  const handleResend = async (channel: 'all' | 'email' | 'whatsapp' = 'email') => {
    if (!orderId) return;
    try {
      await resendMutation.mutateAsync({ orderId, payload: { channel } });
      toast.success(
        'Notifikasi e-tiket & bukti transaksi berhasil dikirim ulang ke email penonton.'
      );
    } catch {
      toast.error('Gagal mengirim ulang email notifikasi. Silakan coba kembali.');
    }
  };

  // Handler mencetak halaman ringkasan detail transaksi melalui dialog cetak browser
  const handlePrint = () => {
    window.print();
  };

  // Helper memformat nominal angka ke format Rupiah Indonesia
  const formatCurrency = (amount?: number | null) => {
    if (amount === undefined || amount === null || Number.isNaN(amount)) {
      return 'Rp 0';
    }
    return `Rp ${amount.toLocaleString('id-ID')}`;
  };

  // Helper memformat string tanggal ISO menjadi waktu lengkap lokal Indonesia
  const formatDateTime = (dateStr?: string | null) => {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      if (Number.isNaN(date.getTime())) return dateStr;
      return date.toLocaleString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  // Helper memformat jadwal tayang film agar ringkas beserta hari dan jam
  const formatScheduleTime = (dateStr?: string | null) => {
    if (!dateStr) return '-';
    try {
      const date = new Date(dateStr);
      if (Number.isNaN(date.getTime())) return dateStr;
      return date.toLocaleString('id-ID', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return dateStr;
    }
  };

  // Helper menghitung umur penonton dari tanggal lahir untuk verifikasi batas usia
  const formatAge = (birthDateStr?: string | null) => {
    if (!birthDateStr) return 'Identitas Terverifikasi';
    try {
      const bDate = new Date(birthDateStr);
      if (Number.isNaN(bDate.getTime())) return birthDateStr;
      const diff = currentTimestamp - bDate.getTime();
      const ageDate = new Date(diff);
      const age = Math.abs(ageDate.getUTCFullYear() - 1970);
      return `${age} Tahun (Lahir: ${bDate.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })})`;
    } catch {
      return birthDateStr;
    }
  };

  // Merender drawer melalui Portal langsung ke document.body
  return createPortal(
    <div className="fixed inset-0 bottom-0 left-0 right-0 top-0 z-50 flex justify-end overflow-hidden">
      {/* Lapisan backdrop gelap penutup area utama */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Kontainer panel drawer responsif di sisi kanan */}
      <div className="relative z-10 flex h-full max-h-screen w-full flex-col border-l border-neutral-800/80 bg-vercel-card text-neutral-200 shadow-2xl sm:max-w-lg md:max-w-xl">
        {/* Header sticky drawer berisi Order ID, tombol salin, dan tombol tutup */}
        <div className="sticky top-0 z-20 flex items-center justify-between border-b border-neutral-800/80 bg-vercel-elevated px-5 py-4 sm:px-6">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
              Audit Detail Transaksi
            </span>
            <div className="mt-1 flex items-center gap-2">
              <h2 className="font-mono text-sm font-extrabold text-white sm:text-base">
                {orderId || 'Detail Transaksi'}
              </h2>
              {orderId && (
                <button
                  type="button"
                  onClick={() => handleCopy(orderId, 'order')}
                  className="rounded p-1 text-neutral-400 transition hover:bg-neutral-800 hover:text-white"
                  title="Salin Order ID"
                >
                  {copiedOrderId ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-neutral-400 transition hover:bg-neutral-800 hover:text-white"
            title="Tutup (Esc)"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Area konten utama drawer yang dapat di-scroll */}
        <div
          data-lenis-prevent
          className="flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-6 sm:py-6"
        >
          {/* Indikator loading saat mengambil data detail pesanan */}
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-20 text-neutral-500">
              <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
              <p className="mt-3 text-xs">Memuat detail transaksi snapshot...</p>
            </div>
          )}

          {/* Kartu pesan error jika gagal memuat detail pesanan */}
          {isError && (
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/10 p-5 text-xs text-rose-300">
              <div className="flex items-center gap-2 font-bold">
                <AlertCircle className="h-4 w-4" />
                <span>Gagal memuat detail transaksi</span>
              </div>
              <p className="mt-1.5 text-neutral-400">
                Terjadi kendala saat membaca data audit. Pastikan koneksi atau backend aktif.
              </p>
            </div>
          )}

          {/* Normalisasi field snapshot/relasi pesanan sebelum merender kartu informasi */}
          {!isLoading &&
            order &&
            (() => {
              const buyerName = order.buyer?.name || order.user_name || 'Guest';
              const buyerEmail = order.buyer?.email || order.user_email || '-';
              const buyerPhone = order.buyer?.phone_number || order.user_phone || null;
              const isPhoneLocked = order.buyer?.is_phone_locked ?? order.is_phone_locked ?? false;
              const birthDate = order.buyer?.birth_date || order.user_birth_date || null;

              const itemTitle =
                order.item_details?.event_title ||
                order.item_details?.movie_title ||
                order.item_title ||
                (order.order_type === 'ticket' ? 'Tiket Bioskop' : 'Sewa Film VoD');
              const venueName =
                order.item_details?.venue_name || order.venue_name || 'Bioskop Rekanan';
              const showTime = order.item_details?.show_time || order.show_time || null;
              const rawSeats = order.item_details?.seats || order.seat_codes || [];
              const seatCodes: string[] = Array.isArray(rawSeats)
                ? rawSeats.map((s) =>
                    typeof s === 'object' && s && 'seat_code' in s
                      ? String((s as { seat_code: string }).seat_code)
                      : String(s)
                  )
                : [];
              const ticketQuantity =
                order.item_details?.ticket_quantity ?? order.ticket_quantity ?? 1;

              const ticketCode = order.item_details?.ticket_code || order.ticket_code || null;
              const checkinStatus =
                order.item_details?.checkin_status || order.checkin_status || 'pending';
              const isGeneralAdmission =
                order.item_details?.seating_type === 'general_admission' ||
                order.seating_type === 'general_admission' ||
                seatCodes.length === 0;

              const grossAmount = order.financials?.gross_amount ?? order.gross_amount ?? 0;
              const discountAmount =
                order.financials?.discount_amount ?? order.discount_amount ?? 0;
              const netAmount = order.financials?.net_amount ?? order.net_amount ?? 0;
              const voucherCode = order.financials?.voucher?.code || order.voucher_code || null;

              const paymentType =
                order.payment_type || order.audit_logs?.payment_type || 'Payment Gateway';
              const gatewayTxId = order.midtrans_transaction_id ?? null;

              const accessDurationHours =
                order.access_duration_hours || order.item_details?.duration_minutes || 48;

              return (
                <>
                  {/* 1. Ringkasan Transaksi & Status */}
                  <div className="space-y-4 rounded-2xl border border-neutral-800/70 bg-vercel-elevated/80 p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start sm:gap-4">
                      <div>
                        <span className="text-[11px] font-medium uppercase tracking-wider text-neutral-400">
                          Total Pembayaran Bersih
                        </span>
                        <div className="mt-1 font-mono text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                          {formatCurrency(netAmount)}
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
                        {order.payment_status === 'paid' && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>PAID</span>
                          </span>
                        )}
                        {order.payment_status === 'pending' && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-400">
                            <Clock className="h-3.5 w-3.5" />
                            <span>PENDING</span>
                          </span>
                        )}
                        {order.payment_status === 'expired' && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-700 bg-neutral-800/80 px-3 py-1 text-xs font-bold text-neutral-400">
                            <AlertCircle className="h-3.5 w-3.5" />
                            <span>EXPIRED</span>
                          </span>
                        )}
                        {order.payment_status === 'failed' && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1 text-xs font-bold text-rose-400">
                            <XCircle className="h-3.5 w-3.5" />
                            <span>FAILED</span>
                          </span>
                        )}

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-neutral-800 bg-neutral-900/90 px-3 py-1 text-xs font-medium text-neutral-300">
                          {order.order_type === 'ticket' ? (
                            <>
                              <Ticket className="h-3.5 w-3.5 text-amber-400" />
                              <span>Tiket Bioskop</span>
                            </>
                          ) : (
                            <>
                              <Film className="h-3.5 w-3.5 text-sinemus-blue-light" />
                              <span>Sewa Film VoD</span>
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 border-t border-neutral-800/60 pt-4 text-xs sm:grid-cols-2">
                      <div>
                        <span className="text-[11px] font-medium text-neutral-400">
                          Waktu Transaksi
                        </span>
                        <p className="mt-1 font-mono text-neutral-200">
                          {formatDateTime(order.created_at)}
                        </p>
                      </div>
                      <div>
                        <span className="text-[11px] font-medium text-neutral-400">Waktu Paid</span>
                        <p
                          className={`mt-1 font-mono ${order.paid_at ? 'font-semibold text-emerald-400' : 'text-neutral-500'}`}
                        >
                          {order.paid_at ? formatDateTime(order.paid_at) : 'Menunggu Pembayaran'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 2. Rincian Tiket / Film */}
                  <div className="space-y-4 rounded-2xl border border-neutral-800/70 bg-vercel-elevated/80 p-5 sm:p-6">
                    <div className="flex items-center justify-between border-b border-neutral-800/60 pb-3">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
                        {order.order_type === 'ticket' ? (
                          <Ticket className="h-4 w-4 text-amber-400" />
                        ) : (
                          <Film className="h-4 w-4 text-sinemus-blue-light" />
                        )}
                        <span>
                          {order.order_type === 'ticket'
                            ? 'Rincian Tiket & Penayangan'
                            : 'Rincian Sewa Film Digital'}
                        </span>
                      </div>

                      {order.order_type === 'ticket' && order.payment_status === 'paid' && (
                        <span className="text-xs font-semibold">
                          {checkinStatus === 'checked_in' ? (
                            <span className="text-emerald-400">Sudah Check-In</span>
                          ) : (
                            <span className="text-blue-400">E-Tiket Aktif</span>
                          )}
                        </span>
                      )}
                    </div>

                    <div>
                      <span className="text-[11px] font-medium text-neutral-400">
                        Judul Karya / Acara
                      </span>
                      <h4 className="mt-1 text-sm font-bold leading-snug text-white sm:text-base">
                        {itemTitle}
                      </h4>
                    </div>

                    {order.order_type === 'ticket' ? (
                      <>
                        <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                          <div>
                            <span className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-400">
                              <MapPin className="h-3.5 w-3.5 text-neutral-400" />
                              Lokasi / Bioskop
                            </span>
                            <p className="mt-1 text-xs font-semibold text-neutral-100 sm:text-sm">
                              {venueName}
                            </p>
                          </div>
                          <div>
                            <span className="flex items-center gap-1.5 text-[11px] font-medium text-neutral-400">
                              <Calendar className="h-3.5 w-3.5 text-neutral-400" />
                              Jadwal Penayangan
                            </span>
                            <p className="mt-1 font-mono text-xs font-semibold text-neutral-100 sm:text-sm">
                              {formatScheduleTime(showTime)}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2 pt-1">
                          <span className="text-[11px] font-medium text-neutral-400">
                            {isGeneralAdmission
                              ? `Tipe Akses (${ticketQuantity} tiket)`
                              : `Kursi Dipesan (${ticketQuantity} tiket)`}
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {seatCodes && seatCodes.length > 0 ? (
                              seatCodes.map((seat) => (
                                <span
                                  key={seat}
                                  className="rounded-lg border border-neutral-700 bg-neutral-800/90 px-3 py-1 font-mono text-xs font-bold text-white"
                                >
                                  {seat}
                                </span>
                              ))
                            ) : (
                              <span className="rounded-lg border border-blue-500/25 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
                                General Admission (Tanpa Nomor Kursi)
                              </span>
                            )}
                          </div>
                        </div>

                        {ticketCode && order.payment_status === 'paid' && (
                          <div className="rounded-xl border border-blue-500/25 bg-blue-500/10 p-4 text-xs">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                              <div>
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                                  Kode E-Tiket Digital
                                </span>
                                <p className="mt-1 font-mono text-sm font-bold text-white">
                                  {ticketCode}
                                </p>
                              </div>
                              <div>
                                <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-blue-300">
                                  Status Gerbang Venue
                                </span>
                                <p
                                  className={`mt-1 text-sm font-semibold ${
                                    checkinStatus === 'checked_in'
                                      ? 'text-emerald-400'
                                      : 'text-blue-200'
                                  }`}
                                >
                                  {checkinStatus === 'checked_in'
                                    ? 'Sudah Dipindai (Checked-In)'
                                    : 'Belum Dipindai (Siap Scan)'}
                                </p>
                              </div>
                            </div>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                        <div>
                          <span className="text-[11px] font-medium text-neutral-400">
                            Masa Sewa
                          </span>
                          <p className="mt-1 text-sm font-semibold text-neutral-100">
                            {accessDurationHours} Jam Streaming
                          </p>
                        </div>
                        <div>
                          <span className="text-[11px] font-medium text-neutral-400">
                            Status Akses
                          </span>
                          <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-400">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>Aktif & Terbuka</span>
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 3. Data Pembeli */}
                  <div className="space-y-4 rounded-2xl border border-neutral-800/70 bg-vercel-elevated/80 p-5 sm:p-6">
                    <div className="flex items-center gap-2 border-b border-neutral-800/60 pb-3 text-xs font-bold uppercase tracking-wider text-white">
                      <User className="h-4 w-4 text-blue-400" />
                      <span>Data Pembeli</span>
                    </div>

                    <div className="grid grid-cols-1 gap-x-6 gap-y-4 text-xs sm:grid-cols-2">
                      <div>
                        <span className="text-[11px] font-medium text-neutral-400">
                          Nama Lengkap
                        </span>
                        <p
                          className="mt-1 text-xs font-semibold text-white sm:text-sm"
                          title={buyerName}
                        >
                          {buyerName}
                        </p>
                      </div>

                      <div>
                        <span className="text-[11px] font-medium text-neutral-400">
                          Email Pembeli
                        </span>
                        <p
                          className="mt-1 truncate font-mono text-xs text-neutral-200 sm:text-sm"
                          title={buyerEmail}
                        >
                          {buyerEmail}
                        </p>
                      </div>

                      <div>
                        <span className="text-[11px] font-medium text-neutral-400">
                          Nomor WhatsApp
                        </span>
                        <div className="mt-1 flex items-center gap-2 font-mono text-xs text-neutral-200 sm:text-sm">
                          <span>{buyerPhone || '-'}</span>
                          {isPhoneLocked && (
                            <span
                              title="Nomor Terverifikasi & Terkunci"
                              className="inline-flex items-center gap-1 rounded bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400"
                            >
                              <Lock className="h-3 w-3" />
                              <span>Terkunci</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] font-medium text-neutral-400">
                          Verifikasi Penonton
                        </span>
                        <p
                          className="mt-1 text-xs text-neutral-200 sm:text-sm"
                          title={formatAge(birthDate)}
                        >
                          {formatAge(birthDate)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* 4. Rincian Finansial & Gateway */}
                  <div className="space-y-4 rounded-2xl border border-neutral-800/70 bg-vercel-elevated/80 p-5 sm:p-6">
                    <div className="flex items-center gap-2 border-b border-neutral-800/60 pb-3 text-xs font-bold uppercase tracking-wider text-white">
                      <CreditCard className="h-4 w-4 text-emerald-400" />
                      <span>Rincian Finansial & Gateway</span>
                    </div>

                    <div className="space-y-3 text-xs">
                      <div className="flex items-center justify-between text-neutral-400">
                        <span>Harga Kotor (Gross)</span>
                        <span className="font-mono text-xs font-medium text-neutral-200 sm:text-sm">
                          {formatCurrency(grossAmount)}
                        </span>
                      </div>

                      {discountAmount > 0 && (
                        <div className="flex items-center justify-between text-rose-400">
                          <span className="flex items-center gap-1.5">
                            <Tag className="h-3.5 w-3.5" />
                            <span>Diskon Voucher ({voucherCode || 'Promo'})</span>
                          </span>
                          <span className="font-mono text-xs font-medium sm:text-sm">
                            - {formatCurrency(discountAmount)}
                          </span>
                        </div>
                      )}

                      <div className="flex items-center justify-between border-t border-neutral-800/60 pt-3 text-xs font-bold text-white">
                        <span>Total Pembayaran Bersih</span>
                        <span className="font-mono text-sm font-extrabold text-emerald-400 sm:text-base">
                          {formatCurrency(netAmount)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 gap-4 border-t border-neutral-800/60 pt-4 text-xs sm:grid-cols-2">
                        <div>
                          <span className="text-[11px] font-medium text-neutral-400">
                            Kanal Pembayaran
                          </span>
                          <p className="mt-1 font-semibold text-neutral-200">{paymentType}</p>
                        </div>

                        <div>
                          <span className="text-[11px] font-medium text-neutral-400">
                            ID Transaksi Gateway
                          </span>
                          <div className="mt-1 flex items-center gap-2 font-mono text-xs text-neutral-300">
                            <span className="max-w-[160px] truncate" title={gatewayTxId || '-'}>
                              {gatewayTxId || '-'}
                            </span>
                            {gatewayTxId && (
                              <button
                                type="button"
                                onClick={() => handleCopy(gatewayTxId, 'gateway')}
                                className="rounded p-1 text-neutral-400 transition hover:bg-neutral-800 hover:text-white"
                                title="Salin ID Transaksi"
                              >
                                {copiedGatewayId ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 5. Aksi Operasional - Responsive buttons */}
                  <div className="rounded-2xl border border-neutral-800/70 bg-vercel-elevated/80 p-4 sm:p-5">
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => handleResend('email')}
                        disabled={resendMutation.isPending || order.payment_status !== 'paid'}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0066FF] px-4 py-3 text-xs font-semibold text-white transition hover:bg-blue-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        {resendMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Send className="h-4 w-4" />
                        )}
                        <span>Kirim Ulang Tiket</span>
                      </button>

                      <button
                        type="button"
                        onClick={handlePrint}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-neutral-700/80 bg-neutral-800/80 px-4 py-3 text-xs font-semibold text-neutral-200 transition hover:bg-neutral-700 hover:text-white active:scale-[0.98]"
                      >
                        <Printer className="h-4 w-4 text-neutral-400" />
                        <span>Cetak Bukti</span>
                      </button>
                    </div>
                  </div>
                </>
              );
            })()}
        </div>

        {/* Bagian footer drawer dengan tombol tutup */}
        <div className="flex justify-end border-t border-neutral-800/80 bg-vercel-elevated px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-neutral-700 bg-neutral-800 px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-neutral-700 active:scale-[0.98] sm:w-auto"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
