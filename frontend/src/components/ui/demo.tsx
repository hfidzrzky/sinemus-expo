/**
 * @file demo.tsx
 * Berkas ini mendefinisikan komponen pratinjau (demo) untuk menampilkan variasi status dari komponen StatusDot.
 */

// Mengimpor komponen StatusDot dari modul UI status-dot
import StatusDot from '@/components/ui/status-dot';

/**
 * Komponen demo untuk memperlihatkan tampilan berbagai state dan tone indikator StatusDot beserta labelnya.
 */
export default function StatusDotDemo() {
  return (
    // Kontainer vertikal untuk menyusun daftar contoh komponen StatusDot
    <div className="flex flex-col items-start gap-4 p-8">
      {/* Contoh StatusDot untuk state proses build/pembuatan */}
      <StatusDot state="BUILDING" showLabel />
      {/* Contoh StatusDot untuk state siap/sukses */}
      <StatusDot state="READY" showLabel />
      {/* Contoh StatusDot untuk state gagal/error */}
      <StatusDot state="ERROR" showLabel />
      {/* Contoh StatusDot untuk state dalam antrean */}
      <StatusDot state="QUEUED" showLabel />
      {/* Contoh StatusDot berbasis tone aktif dengan teks label kustom */}
      <StatusDot tone="active" label="Live" showLabel />
    </div>
  );
}
