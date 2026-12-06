/**
 * Utility formatters untuk domain admin Sinemus.
 * Menyediakan fungsi pemformatan nilai agar konsisten ditampilkan pada komponen antarmuka admin.
 */

/**
 * Format durasi video ke format ringkas dan ramah penonton/admin.
 * Mengonversi nilai detik atau menit menjadi string berakhiran `j` (jam), `m` (menit), atau `d` (detik).
 * Contoh:
 * - 600 detik / 10 menit -> "10m"
 * - 7800 detik / 130 menit -> "2j 10m"
 * - 45 detik -> "45d"
 */
export function formatStreamDuration(secondsOrMinutes?: number | null, isMinutes = false): string {
  // Kembalikan string kosong jika durasi tidak valid, null, atau bernilai kurang dari/sama dengan nol
  if (!secondsOrMinutes || secondsOrMinutes <= 0) return '';
  // Normalisasi input ke satuan total detik berdasarkan flag isMinutes
  const totalSeconds = isMinutes ? Math.round(secondsOrMinutes * 60) : Math.round(secondsOrMinutes);

  // Hitung komponen jam, sisa menit, dan sisa detik
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  // Tampilkan jam dan menit jika keduanya lebih dari nol
  if (hours > 0 && minutes > 0) {
    return `${hours}j ${minutes}m`;
  }
  // Tampilkan hanya jam jika menit bernilai nol
  if (hours > 0) {
    return `${hours}j`;
  }
  // Tampilkan hanya menit jika durasi kurang dari satu jam namun minimal satu menit
  if (minutes > 0) {
    return `${minutes}m`;
  }
  // Tampilkan satuan detik jika durasi kurang dari satu menit
  return `${seconds}d`;
}
