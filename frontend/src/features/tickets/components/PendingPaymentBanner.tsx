/**
 * Komponen PendingPaymentBanner
 * Menampilkan banner tagihan pembayaran tiket yang masih tertunda beserta timer penguncian kursi 15 menit,
 * aksi lanjut bayar Midtrans Snap, cek status sinkronisasi, dan pembatalan pesanan.
 */

// Pustaka React dan useState untuk mengelola konfirmasi pembatalan pesanan
import React, { useState } from 'react';
// Ikon waktu, keamanan pembayaran, sinkronisasi status, dan batal dari Lucide React
import { Clock, ShieldCheck, RefreshCw, XCircle } from 'lucide-react';
// Utilitas notifikasi toast untuk umpan balik transaksi
import { toast } from 'sonner';
// Hook TanStack Query untuk menginvalidasi cache tiket dan jadwal event
import { useQueryClient } from '@tanstack/react-query';
// Utilitas penggabungan kelas CSS dan pemformat tanggal Indonesia
import { cn, formatDateIndonesia } from '@/lib/utils';
// Hook dari domain checkout untuk timer penguncian kursi, Snap payment, sinkronisasi, dan pembatalan pesanan
import {
  useCountdownTimer,
  useSnapPayment,
  useSyncOrderMutation,
  useCancelOrderMutation,
} from '@/features/checkout';
// Tipe data ringkasan tiket
import type { TicketItem } from '../types';
// Kunci query daftar tiket pengguna untuk di-invalidate pasca mutasi
import { MY_TICKETS_QUERY_KEY } from '../api/useMyTicketsQuery';

// Properti komponen PendingPaymentBanner
export interface PendingPaymentBannerProps {
  ticket: TicketItem;
  onPaymentSuccess?: () => void;
  className?: string;
}

// Ekspor komponen banner tagihan pembayaran tertunda
export const PendingPaymentBanner: React.FC<PendingPaymentBannerProps> = ({
  ticket,
  onPaymentSuccess,
  className,
}) => {
  // Instance QueryClient untuk menyegarkan daftar tiket dan ketersediaan kursi event
  const queryClient = useQueryClient();
  // State penanda apakah dialog konfirmasi pembatalan inline sedang dibuka
  const [isConfirmingCancel, setIsConfirmingCancel] = useState(false);

  // Hook Countdown Timer Penguncian Kursi (15 Menit)
  const timer = useCountdownTimer({
    expiresAt: ticket.expires_at ?? null,
    onExpire: () => {
      queryClient.invalidateQueries({ queryKey: MY_TICKETS_QUERY_KEY });
      queryClient.invalidateQueries({ queryKey: ['events'] });
      toast.error('Batas waktu pembayaran telah habis', {
        description: 'Alokasi kursi untuk pesanan Anda telah dilepaskan kembali.',
      });
    },
  });

  // Mutasi untuk memeriksa status order dan membatalkan order tertunda
  const syncOrderMutation = useSyncOrderMutation();
  const cancelOrderMutation = useCancelOrderMutation();

  // Integrasi Midtrans Snap untuk Melanjutkan Pembayaran
  const { payWithSnap, isPaying } = useSnapPayment({
    onSuccess: (result) => {
      const orderId = result.order_id || ticket.order_id;
      syncOrderMutation.mutate(
        { order_id: orderId },
        {
          onSuccess: (data) => {
            if (data.status === 'paid') {
              queryClient.invalidateQueries({ queryKey: MY_TICKETS_QUERY_KEY });
              queryClient.invalidateQueries({ queryKey: ['events'] });
              toast.success('Pembayaran Berhasil Dikonfirmasi!', {
                description: `Order ID: ${orderId}. E-tiket Anda telah terbit di bawah.`,
              });
              onPaymentSuccess?.();
            }
          },
        }
      );
    },
    onPending: () => {
      toast.info('Menunggu penyelesaian pembayaran', {
        description: `Selesaikan pembayaran Anda untuk Order ID: ${ticket.order_id}`,
      });
    },
    onError: () => {
      toast.error('Pembayaran tidak berhasil diselesaikan.');
    },
  });

  // Handler untuk membuka dialog pembayaran Snap menggunakan token tersimpan
  const handlePayNow = () => {
    if (!ticket.snap_token) {
      toast.error('Token pembayaran tidak ditemukan. Silakan periksa kembali jadwal penayangan.');
      return;
    }
    payWithSnap(ticket.snap_token);
  };

  // Handler untuk memeriksa status pembayaran secara manual ke server
  const handleCheckStatus = () => {
    syncOrderMutation.mutate(
      { order_id: ticket.order_id },
      {
        onSuccess: (data) => {
          if (data.status === 'paid') {
            queryClient.invalidateQueries({ queryKey: MY_TICKETS_QUERY_KEY });
            queryClient.invalidateQueries({ queryKey: ['events'] });
            toast.success('Pembayaran Terverifikasi!', {
              description: 'E-tiket Anda telah resmi terbit dan siap digunakan.',
            });
            onPaymentSuccess?.();
          } else if (data.status === 'pending') {
            toast.info('Menunggu Pembayaran', {
              description:
                'Pembayaran belum terdeteksi. Selesaikan tagihan di aplikasi bank/e-wallet Anda.',
            });
          } else {
            queryClient.invalidateQueries({ queryKey: MY_TICKETS_QUERY_KEY });
            toast.error('Pesanan Tidak Berhasil', {
              description: `Status: ${data.status}. Kursi telah dilepaskan.`,
            });
          }
        },
        onError: () => {
          toast.error('Gagal memeriksa status ke server. Coba beberapa saat lagi.');
        },
      }
    );
  };

  // Handler untuk membatalkan pesanan tertunda dan melepaskan kembali kunci kursi
  const handleCancel = () => {
    cancelOrderMutation.mutate(
      { order_id: ticket.order_id },
      {
        onSuccess: () => {
          setIsConfirmingCancel(false);
          queryClient.invalidateQueries({ queryKey: MY_TICKETS_QUERY_KEY });
          queryClient.invalidateQueries({ queryKey: ['events'] });
          toast.success('Pesanan Dibatalkan', {
            description:
              'Kunci kursi telah dibebaskan. Anda dapat memilih kembali jadwal atau kursi lain.',
          });
        },
        onError: () => {
          toast.error('Gagal membatalkan pesanan.');
        },
      }
    );
  };

  // Sembunyikan banner jika batas waktu pembayaran telah berakhir
  if (timer.isExpired) {
    return null;
  }

  // Format nominal total tagihan pesanan ke format ribuan Indonesia
  const formattedAmount = (ticket.net_amount || ticket.gross_amount || 0).toLocaleString('id-ID');

  return (
    <div
      className={cn(
        'overflow-hidden rounded-2xl border border-amber-500/30 bg-vercel-card p-4 shadow-vercel-card sm:p-5',
        className
      )}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        {/* Kolom Informasi Tagihan, Order ID, Jadwal Event, Kursi & Waktu Hitung Mundur */}
        <div className="space-y-2">
          {/* Baris Status Pembayaran, Order ID, dan Badge Timer */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              MENUNGGU PEMBAYARAN
            </span>

            <span className="font-mono text-xs text-neutral-400">{ticket.order_id}</span>

            {/* Badge Hitung Mundur Langsung */}
            <div
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium tabular-nums',
                timer.isCritical || timer.isWarning
                  ? 'border border-rose-500/30 bg-rose-500/10 text-rose-300 motion-safe:animate-pulse'
                  : 'border border-neutral-700/60 bg-neutral-800/80 text-amber-200'
              )}
            >
              <Clock className="h-3 w-3" />
              <span>Sisa: {timer.formatted}</span>
            </div>
          </div>

          {/* Judul Screening & Detail Venue */}
          <div>
            <h3 className="text-base font-bold text-white sm:text-lg">{ticket.event_title}</h3>
            <p className="text-xs text-neutral-400">
              {ticket.venue_name}, {ticket.city} &bull; {formatDateIndonesia(ticket.show_time)}
            </p>
          </div>

          {/* Rincian Kursi & Total Nominal Tagihan */}
          <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-300">
            {ticket.seat_codes && ticket.seat_codes.length > 0 ? (
              <span>
                Kursi:{' '}
                <span className="font-mono font-semibold text-white">
                  {ticket.seat_codes.join(', ')}
                </span>
              </span>
            ) : (
              <span>General Admission</span>
            )}
            <span>&bull;</span>
            <span>
              Total: <span className="font-mono font-bold text-white">Rp {formattedAmount}</span>
            </span>
          </div>
        </div>

        {/* Kolom Tombol Aksi Pembayaran, Cek Status, dan Pembatalan */}
        <div className="flex flex-col gap-2 sm:items-end">
          {isConfirmingCancel ? (
            /* Konfirmasi Inline Pembatalan Pesanan */
            <div className="flex items-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 p-2">
              <span className="text-xs text-rose-200">Batalkan pesanan ini?</span>
              <button
                type="button"
                onClick={handleCancel}
                disabled={cancelOrderMutation.isPending}
                className="rounded-lg bg-rose-500 px-3 py-1 font-sans text-xs font-semibold text-white transition-colors hover:bg-rose-600 disabled:opacity-40"
              >
                {cancelOrderMutation.isPending ? 'Memproses...' : 'Ya, Batalkan'}
              </button>
              <button
                type="button"
                onClick={() => setIsConfirmingCancel(false)}
                className="rounded-lg bg-neutral-800 px-2.5 py-1 font-sans text-xs font-medium text-neutral-300 hover:bg-neutral-700"
              >
                Batal
              </button>
            </div>
          ) : (
            /* Baris Tombol Aksi Utama */
            <div className="flex flex-wrap items-center gap-2">
              {/* Tombol Utama: Bayar Sekarang (Buka Snap) */}
              <button
                type="button"
                onClick={handlePayNow}
                disabled={isPaying || !ticket.snap_token}
                className="flex items-center gap-1.5 rounded-xl bg-white px-4 py-2.5 font-sans text-xs font-semibold text-black transition-colors hover:bg-neutral-200 disabled:opacity-40"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Bayar Sekarang</span>
              </button>

              {/* Tombol Cek Status */}
              <button
                type="button"
                onClick={handleCheckStatus}
                disabled={syncOrderMutation.isPending}
                className="flex items-center gap-1.5 rounded-xl border border-neutral-700 bg-neutral-800 px-3 py-2.5 font-sans text-xs font-medium text-neutral-200 transition-colors hover:bg-neutral-700 hover:text-white"
              >
                <RefreshCw
                  className={cn('h-3.5 w-3.5', syncOrderMutation.isPending && 'animate-spin')}
                />
                <span>Cek Status</span>
              </button>

              {/* Tombol Batalkan */}
              <button
                type="button"
                onClick={() => setIsConfirmingCancel(true)}
                className="rounded-xl border border-neutral-800 bg-neutral-900/80 px-2.5 py-2.5 font-sans text-xs font-medium text-neutral-400 transition-colors hover:border-rose-900/50 hover:text-rose-400"
                title="Batalkan pesanan dan lepaskan kursi"
                aria-label="Batalkan pesanan dan lepaskan kursi"
              >
                <XCircle className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Catatan Pengingat Batas Waktu Pembayaran */}
          <p className="text-[11px] text-neutral-500">
            Selesaikan pembayaran sebelum batas waktu berakhir agar kursi tidak dilepas.
          </p>
        </div>
      </div>
    </div>
  );
};
