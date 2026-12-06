/**
 * PUBLIC API GATEWAY — DOMAIN EVENTS
 * Berkas barrel sebagai satu-satunya pintu ekspor publik untuk fitur Event & Penjadwalan Bioskop.
 */

// Ekspor tipe dan antarmuka TypeScript untuk domain events
export type {
  EventType,
  SeatingType,
  SeatStatus,
  SeatType,
  EventSummary,
  EventVenueItem,
  ScheduleItem,
  EventDetail,
  SeatItem,
  ScheduleSeatMap,
  EventFilterParams,
  EventFormatItem,
  EventsPaginationMeta,
  PaginatedEventsResult,
} from './types';

// Ekspor tipe status penjualan tiket acara
export type { EventSalesPhase, EventSalesStatusInfo } from './hooks/useEventSalesStatus';
// Ekspor hook dan fungsi kalkulasi siklus status penjualan tiket
export { useEventSalesStatus, calculateEventSalesStatus } from './hooks/useEventSalesStatus';

// Ekspor query hooks, fetcher API, dan query keys untuk daftar acara, kota, dan format
export {
  useEventsQuery,
  fetchEvents,
  EVENTS_QUERY_KEY,
  useEventCitiesQuery,
  fetchEventCities,
  EVENT_CITIES_QUERY_KEY,
  useEventFormatsQuery,
  fetchEventFormats,
  EVENT_FORMATS_QUERY_KEY,
} from './api/useEventsQuery';

// Ekspor query hook, fetcher, dan query key untuk detail acara
export {
  useEventDetailQuery,
  fetchEventDetail,
  EVENT_DETAIL_QUERY_KEY,
} from './api/useEventDetailQuery';

// Ekspor query hook, fetcher, dan query key untuk peta kursi jadwal tayang
export {
  useScheduleSeatsQuery,
  fetchScheduleSeats,
  SCHEDULE_SEATS_QUERY_KEY,
} from './api/useScheduleSeatsQuery';

// Ekspor komponen kartu ringkasan acara
export { EventCard } from './components/EventCard';
// Ekspor komponen dan tipe props tampilan kosong saat acara tidak ditemukan
export { EmptyEventsState, type EmptyEventsStateProps } from './components/EmptyEventsState';
// Ekspor komponen pemilih jadwal tayang acara
export { ScheduleSelector } from './components/ScheduleSelector';
// Ekspor komponen grid pemilihan kursi bioskop
export { SeatGrid } from './components/SeatGrid';
// Ekspor komponen pemilih jumlah tiket untuk acara tanpa nomor kursi (general admission)
export { GeneralAdmissionSelector } from './components/GeneralAdmissionSelector';
// Ekspor komponen drawer detail acara dan drawer aturan penayangan
export { EventDetailDrawer, EventRulesDrawer } from './components/EventDetailDrawer';

// Ekspor data mock statis untuk keperluan pengujian dan MSW
export { MOCK_EVENTS, MOCK_EVENT_DETAILS, generateMockSeatMap } from './mocks/fixtures';
// Ekspor handler Mock Service Worker (MSW) domain events
export { eventsHandlers } from './mocks';

// Ekspor fungsi utilitas pemformat durasi film dan normalisasi pemeran
export {
  formatMovieDuration,
  normalizeCastMember,
  formatCastSummary,
  type NormalizedCastMember,
} from './utils/formatters';
