/**
 * @file index.ts
 * Berkas barrel (pintu ekspor publik) untuk modul pemutar video sinema SinemusCinemaPlayer.
 */

// Mengekspor komponen utama pemutar video HLS/DASH berbasis Shaka Player
export { SinemusCinemaPlayer } from './SinemusCinemaPlayer';
// Mengekspor tipe properti pemutar dan struktur data track resolusi video
export type { SinemusCinemaPlayerProps, ResolutionTrack } from './types';
