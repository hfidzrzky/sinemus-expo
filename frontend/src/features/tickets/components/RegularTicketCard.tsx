/**
 * Komponen RegularTicketCard
 * Menampilkan kartu e-tiket screening bioskop beserta informasi venue, kursi, status check-in, tombol unduh PDF, dan modal QR.
 */

// Pustaka React dan useState untuk mengatur buka/tutup modal QR e-tiket
import React, { useState } from 'react';
// Ikon QR Code dan Unduh PDF dari Lucide React
import { QrCode, Download } from 'lucide-react';
// Utilitas pemformat tanggal dan waktu lokal Indonesia
import { formatDateIndonesia } from '@/lib/utils';
// Konstanta salinan teks standar antarmuka pengguna (UI Copy)
import { UI_COPY } from '@/constants/ui-copy';
// Tipe data ringkasan tiket
import type { TicketItem } from '../types';

// Komponen modal penampil QR Code e-tiket
import { RegularTicketQrModal } from './RegularTicketQrModal';
// Custom hook pengunduh PDF tiket resmi dari backend
import { useDownloadTicketPdf } from '../hooks/useDownloadTicketPdf';

// Properti komponen RegularTicketCard
export interface RegularTicketCardProps {
  ticket: TicketItem;
}

// Ekspor komponen kartu e-tiket screening reguler
export const RegularTicketCard: React.FC<RegularTicketCardProps> = ({ ticket }) => {
  // State pengendali visibilitas modal QR Code e-tiket
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);

  // Hook pengunduh PDF e-tiket dan status proses unduhan
  const { downloadTicketPdf, isDownloading } = useDownloadTicketPdf();

  // Status check-in dan apakah jadwal tayang tiket masih akan datang
  const isCheckedIn = ticket.checkin_status === 'checked_in';
  const isUpcoming = ticket.is_upcoming;

  // Penentuan kelas warna titik indikator, teks status, dan label status e-tiket
  const statusDotClass = isCheckedIn
    ? 'bg-neutral-500'
    : isUpcoming
      ? 'bg-emerald-400'
      : 'bg-neutral-600';
  const statusTextClass = isCheckedIn
    ? 'text-neutral-400'
    : isUpcoming
      ? 'text-neutral-200'
      : 'text-neutral-500';
  const statusLabel = isCheckedIn
    ? UI_COPY.TICKETS.STATUS_CHECKED_IN
    : isUpcoming
      ? UI_COPY.TICKETS.STATUS_ACTIVE
      : UI_COPY.TICKETS.STATUS_EXPIRED;

  // Handler untuk memicu pengunduhan file PDF tiket resmi
  const handleDownloadPdf = () => {
    downloadTicketPdf(ticket.order_id);
  };

  return (
    <>
      <div
        data-reveal-item
        className="flex flex-col justify-between gap-4 px-4 py-4 transition-colors hover:bg-neutral-900/50 sm:flex-row sm:items-center sm:px-5 sm:py-5"
      >
        {/* Bagian Kiri: Poster & Metadata Event (Judul, Venue, Waktu Tayang, Kursi, Kode Tiket) */}
        <div className="flex min-w-0 items-start gap-3.5 sm:items-center">
          <img
            src={ticket.poster_url}
            alt={ticket.event_title}
            className="h-20 w-14 shrink-0 rounded-lg border border-neutral-800 bg-neutral-950 object-cover sm:h-24 sm:w-16"
          />

          <div className="min-w-0 space-y-1">
            <h3 className="truncate font-display text-base font-semibold text-white">
              {ticket.event_title}
            </h3>

            <p className="text-xs text-neutral-400">
              {ticket.venue_name}, {ticket.city}
            </p>

            <p className="text-xs text-neutral-400">{formatDateIndonesia(ticket.show_time)}</p>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-0.5 text-xs">
              {ticket.seat_codes && ticket.seat_codes.length > 0 ? (
                <span className="text-neutral-300">
                  Kursi{' '}
                  <span className="font-mono font-medium text-white">
                    {ticket.seat_codes.join(', ')}
                  </span>
                </span>
              ) : (
                <span className="text-neutral-300">Free Seating</span>
              )}
              <span aria-hidden="true" className="text-neutral-700">
                &bull;
              </span>
              <span className="font-mono text-[11px] tabular-nums text-neutral-500">
                {ticket.ticket_code || ticket.order_id}
              </span>
            </div>
          </div>
        </div>

        {/* Bagian Kanan: Status Tiket & Tombol Aksi (Unduh PDF & Lihat QR) */}
        <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 sm:flex-col sm:items-end sm:gap-2.5">
          {/* Indikator Status Check-in / Aktif / Kedaluwarsa */}
          <div className="inline-flex items-center gap-1.5 text-xs font-medium">
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusDotClass}`}
            />
            <span className={statusTextClass}>{statusLabel}</span>
          </div>

          {/* Kelompok Tombol Aksi */}
          <div className="flex items-center gap-2">
            {/* Tombol Unduh PDF (Hanya muncul untuk tiket yang akan datang) */}
            {isUpcoming && (
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={isDownloading}
                className="inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-neutral-400 transition-colors hover:bg-neutral-800/60 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98] disabled:opacity-50"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{isDownloading ? 'Mengunduh...' : 'Unduh PDF'}</span>
              </button>
            )}

            {/* Tombol Pembuka Modal QR Code / Pass Tiket */}
            <button
              type="button"
              onClick={() => setIsQrModalOpen(true)}
              className={
                isUpcoming
                  ? 'inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg bg-sinemus-blue px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-sinemus-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98]'
                  : 'inline-flex min-h-[36px] items-center justify-center gap-1.5 rounded-lg bg-neutral-800/80 px-3.5 py-1.5 text-xs font-medium text-neutral-200 transition-colors hover:bg-neutral-700 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98]'
              }
            >
              <QrCode className="h-3.5 w-3.5" />
              <span>
                {isUpcoming ? UI_COPY.TICKETS.BTN_VIEW_QR : UI_COPY.TICKETS.BTN_VIEW_PASS}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Modal Pop-up QR Code E-Tiket */}
      <RegularTicketQrModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        ticket={ticket}
      />
    </>
  );
};
