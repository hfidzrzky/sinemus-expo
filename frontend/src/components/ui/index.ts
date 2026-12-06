/**
 * @file index.ts
 * Berkas barrel (pintu ekspor publik) untuk seluruh komponen antarmuka dasar (UI primitives).
 */

// Mengekspor komponen indikator titik status beserta tipe properti, ukuran, state, dan tone-nya
export {
  StatusDot,
  type StatusDotProps,
  type StatusDotSize,
  type StatusDotState,
  type StatusDotTone,
} from './status-dot';
// Mengekspor komponen demo StatusDot sebagai StatusDotDemo untuk kebutuhan dokumentasi/pratinjau UI
export { default as StatusDotDemo } from './demo';
