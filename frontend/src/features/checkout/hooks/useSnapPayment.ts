/**
 * Custom hook headless untuk membungkus integrasi Midtrans Snap JS SDK (`window.snap.pay`),
 * mengelola tahapan UI pembayaran (`PaymentStage`), dan menyediakan simulasi khusus mode Mock MSW.
 */

// Impor React hooks untuk manajemen state tahapan pembayaran dan memoization callback
import { useState, useCallback } from 'react';
// Impor utilitas notifikasi toast dari sonner
import { toast } from 'sonner';
// Impor tipe callback, hasil transaksi Midtrans Snap, dan tipe stage pembayaran
import type { MidtransSnapCallbacks, MidtransSnapResult, PaymentStage } from '../types';

// Antarmuka opsi callback global untuk hook useSnapPayment
export interface UseSnapPaymentOptions {
  onSuccess?: (result: MidtransSnapResult) => void;
  onPending?: (result: MidtransSnapResult) => void;
  onError?: (result: MidtransSnapResult) => void;
  onClose?: () => void;
}

// Antarmuka nilai kembalian hook useSnapPayment
export interface UseSnapPaymentReturn {
  isPaying: boolean;
  paymentStage: PaymentStage;
  paymentResult: MidtransSnapResult | null;
  payWithSnap: (token: string, callbacks?: MidtransSnapCallbacks) => void;
  setPaymentStage: (stage: PaymentStage) => void;
  resetPaymentState: () => void;
}

/**
 * Hook pengelola popup pembayaran Midtrans Snap dan siklus status transaksinya.
 */
export function useSnapPayment(options?: UseSnapPaymentOptions): UseSnapPaymentReturn {
  // State tahapan pembayaran saat ini (idle, opening, awaiting_customer, verifying, settled, pending, failed)
  const [paymentStage, setPaymentStage] = useState<PaymentStage>('idle');
  // State hasil transaksi mentah terakhir yang diterima dari Midtrans Snap
  const [paymentResult, setPaymentResult] = useState<MidtransSnapResult | null>(null);

  // Penanda apakah alur pembayaran sedang aktif berjalan atau diverifikasi
  const isPaying =
    paymentStage === 'opening' ||
    paymentStage === 'awaiting_customer' ||
    paymentStage === 'verifying';

  // Fungsi untuk membuka popup pembayaran Midtrans Snap menggunakan snap_token dari backend
  const payWithSnap = useCallback(
    (token: string, customCallbacks?: MidtransSnapCallbacks) => {
      if (!token) {
        toast.error('Token pembayaran tidak valid.');
        return;
      }

      setPaymentStage('opening');

      // Periksa apakah Snap JS SDK sudah terpasang di window
      if (typeof window !== 'undefined' && window.snap && typeof window.snap.pay === 'function') {
        setPaymentStage('awaiting_customer');
        window.snap.pay(token, {
          onSuccess: (result) => {
            // Handshake verification: Pertahankan stage 'verifying' agar UI tidak flashback ke form checkout
            setPaymentStage('verifying');
            setPaymentResult(result);
            customCallbacks?.onSuccess?.(result);
            options?.onSuccess?.(result);
          },
          onPending: (result) => {
            setPaymentStage('pending');
            setPaymentResult(result);
            customCallbacks?.onPending?.(result);
            options?.onPending?.(result);
          },
          onError: (result) => {
            setPaymentStage('failed');
            setPaymentResult(result);
            customCallbacks?.onError?.(result);
            options?.onError?.(result);
          },
          onClose: () => {
            // Jika user menutup pop-up Snap secara sukarela tanpa transaksi selesai
            setPaymentStage('idle');
            customCallbacks?.onClose?.();
            options?.onClose?.();
          },
        });
      } else {
        const isMockEnabled = import.meta.env.VITE_ENABLE_MOCK === 'true';

        if (isMockEnabled) {
          // Simulasi pembayaran lokal khusus lingkungan Mock Service Worker (MSW)
          toast.info('Midtrans Snap Simulator aktif (Mock Mode)', {
            description: `Token: ${token.slice(0, 16)}... Simulasi pembayaran berhasil.`,
          });

          setPaymentStage('awaiting_customer');
          setTimeout(() => {
            setPaymentStage('verifying');
            const mockResult: MidtransSnapResult = {
              order_id: 'SNM-TKT-MOCK',
              status_code: '200',
              transaction_status: 'settlement',
              payment_type: 'qris',
            };
            setPaymentResult(mockResult);
            customCallbacks?.onSuccess?.(mockResult);
            options?.onSuccess?.(mockResult);
          }, 1000);
        } else {
          // Lingkungan Real Backend: Jangan memalsukan data. Beritahu penonton secara transparan
          setPaymentStage('idle');
          toast.error('Gateway Pembayaran Belum Siap', {
            description:
              'SDK Midtrans Snap belum termuat. Periksa koneksi internet atau nonaktifkan ekstensi pemblokir iklan (ad-blocker).',
          });
        }
      }
    },
    [options]
  );

  // Fungsi untuk mereset status pembayaran kembali ke keadaan awal (idle)
  const resetPaymentState = useCallback(() => {
    setPaymentStage('idle');
    setPaymentResult(null);
  }, []);

  return {
    isPaying,
    paymentStage,
    paymentResult,
    payWithSnap,
    setPaymentStage,
    resetPaymentState,
  };
}
