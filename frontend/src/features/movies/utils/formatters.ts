/**
 * Utility formater untuk metadata karya film VoD.
 * Menyediakan fungsi pemformatan durasi film agar tampil ringkas di antarmuka pengguna.
 */

/**
 * Format durasi menit ke format sinematik ringkas dan humanis.
 * Contoh:
 * - 125 -> "2j 5m"
 * - 120 -> "2j"
 * - 45  -> "45m"
 * - 0 / undefined -> ""
 */
// Ekspor fungsi helper untuk mengonversi total menit menjadi string format jam dan menit
export function formatMovieDuration(minutes?: number | null): string {
  // Kembalikan string kosong bila durasi tidak tersedia atau bernilai nol/negatif
  if (!minutes || minutes <= 0) return '';
  // Hitung jumlah jam penuh dan sisa menit
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  // Gabungkan format jam dan menit jika keduanya lebih dari nol
  if (hours > 0 && remainingMinutes > 0) {
    return `${hours}j ${remainingMinutes}m`;
  }
  // Tampilkan jam saja jika sisa menit habis dibagi 60
  if (hours > 0) {
    return `${hours}j`;
  }
  // Tampilkan menit saja jika durasi kurang dari 1 jam
  return `${remainingMinutes}m`;
}
