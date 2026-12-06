/**
 * Agregator Handler MSW Root (`mocks/handlers.ts`)
 * Mengumpulkan seluruh request handler simulasi API dari public gateway setiap domain fitur
 * sehingga pengembangan UI tetap berjalan mandiri tanpa backend aktif.
 */

// Handler simulasi endpoint autentikasi dan profil pengguna
import { authHandlers } from '@/features/auth';
// Handler simulasi endpoint banner promosi halaman utama
import { bannersHandlers } from '@/features/banners';
// Handler simulasi endpoint katalog event screening dan denah kursi
import { eventsHandlers } from '@/features/events';
// Handler simulasi endpoint katalog film VoD dan pemutaran
import { moviesHandlers } from '@/features/movies';
// Handler simulasi endpoint checkout, voucher, dan pembayaran Midtrans
import { checkoutHandlers } from '@/features/checkout';
// Handler simulasi endpoint e-tiket dan koleksi film pengguna
import { ticketsHandlers } from '@/features/tickets';
// Handler simulasi endpoint panel administrasi dan pemindai gerbang
import { adminHandlers } from '@/features/admin';

/**
 * Root MSW Request Handlers Aggregator
 * Mengumpulkan seluruh request handlers resmi dari public gateway setiap domain fitur.
 * Mematuhi prinsip Zero-UI Coupling & Feature-Driven Architecture.
 */
export const handlers = [
  ...authHandlers,
  ...bannersHandlers,
  ...eventsHandlers,
  ...moviesHandlers,
  ...checkoutHandlers,
  ...ticketsHandlers,
  ...adminHandlers,
];
