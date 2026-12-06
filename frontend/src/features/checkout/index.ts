/**
 * PUBLIC API GATEWAY — DOMAIN CHECKOUT & PAYMENT
 * Seluruh impor lintas domain wajib melalui gateway ini.
 */

// Ekspor tipe dan antarmuka TypeScript untuk alur reservasi kursi, voucher, sewa film, dan Midtrans Snap
export type {
  ReserveSeatsPayload,
  ReserveSeatsResponseData,
  ApplyVoucherPayload,
  ApplyVoucherResponseData,
  RentMoviePayload,
  RentMovieResponseData,
  PaymentStage,
  PaymentStatus,
  PaymentStatusResponseData,
  MidtransSnapResult,
  MidtransSnapCallbacks,
} from './types';

// Ekspor hook mutasi dan fungsi API untuk mengunci kursi serta memulai transaksi checkout tiket
export {
  useReserveSeatsMutation,
  reserveSeats,
  type ReserveSeatsResult,
} from './api/useReserveSeatsMutation';

// Ekspor hook mutasi dan fungsi API untuk validasi dan penerapan kode voucher diskon
export { useApplyVoucherMutation, applyVoucher } from './api/useApplyVoucherMutation';

// Ekspor hook query, fungsi fetcher, dan query key untuk memantau status pembayaran pesanan
export {
  usePaymentStatusQuery,
  fetchPaymentStatus,
  PAYMENT_STATUS_QUERY_KEY,
} from './api/usePaymentStatusQuery';

// Ekspor hook mutasi, fungsi API, dan tipe payload untuk sinkronisasi paksa status pembayaran ke Midtrans
export { useSyncOrderMutation, syncOrder, type SyncOrderPayload } from './api/useSyncOrderMutation';
// Ekspor hook mutasi, fungsi API, dan tipe payload untuk pembatalan pesanan serta pelepasan kursi terkunci
export {
  useCancelOrderMutation,
  cancelOrder,
  type CancelOrderPayload,
} from './api/useCancelOrderMutation';

// Ekspor hook dan tipe state/opsi penghitung mundur batas waktu pembayaran berbasis waktu server
export {
  useCountdownTimer,
  type UseCountdownTimerOptions,
  type CountdownTimerState,
} from './hooks/useCountdownTimer';

// Ekspor hook dan tipe kontrak integrasi Midtrans Snap SDK serta polling status pembayaran
export {
  useSnapPayment,
  type UseSnapPaymentOptions,
  type UseSnapPaymentReturn,
} from './hooks/useSnapPayment';

// Ekspor hook orkestrasi sesi checkout tiket acara (reservasi, voucher, timer, pembayaran, dan pembatalan)
export {
  useEventCheckoutSession,
  type UseEventCheckoutSessionProps,
  type UseEventCheckoutSessionReturn,
} from './hooks/useEventCheckoutSession';

// Ekspor komponen modal utama untuk alur checkout pembelian tiket event
export { EventCheckoutModal, type EventCheckoutModalProps } from './components/EventCheckoutModal';

// Ekspor data fixture tiruan dan handler MSW untuk pengujian domain checkout
export {
  mockVouchersList,
  mockReservationFixture,
  mockVoucherAppliedFixture,
  mockRentMovieFixture,
  mockPaymentStatusFixture,
  checkoutHandlers,
} from './mocks';
