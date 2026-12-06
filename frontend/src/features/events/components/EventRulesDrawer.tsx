/**
 * Berkas alias kompatibilitas mundur untuk EventDetailDrawer.
 * @deprecated Gunakan EventDetailDrawer. Komponen ini dialiaskan untuk backward compatibility.
 */

// Ekspor ulang komponen EventDetailDrawer dan alias EventRulesDrawer
export { EventDetailDrawer as EventRulesDrawer, EventDetailDrawer } from './EventDetailDrawer';
// Ekspor ulang tipe props EventDetailDrawerProps dan alias EventRulesDrawerProps
export type {
  EventDetailDrawerProps as EventRulesDrawerProps,
  EventDetailDrawerProps,
} from './EventDetailDrawer';
