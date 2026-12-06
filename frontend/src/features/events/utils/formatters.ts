/**
 * Berkas fungsi utilitas pemformatan (formatter) untuk metadata karya film dan event screening.
 */

/**
 * Format durasi menit ke format sinematik ringkas dan humanis.
 * Contoh:
 * - 125 -> "2j 5m"
 * - 120 -> "2j"
 * - 45  -> "45m"
 * - 0 / undefined -> ""
 */
export function formatMovieDuration(minutes?: number | null): string {
  // Kembalikan string kosong jika durasi tidak valid atau bernilai nol/negatif
  if (!minutes || minutes <= 0) return '';
  // Hitung total jam bulat dan sisa menit
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours > 0 && remainingMinutes > 0) {
    return `${hours}j ${remainingMinutes}m`;
  }
  if (hours > 0) {
    return `${hours}j`;
  }
  return `${remainingMinutes}m`;
}

// Antarmuka hasil normalisasi satu data pemeran film
export interface NormalizedCastMember {
  actor: string;
  role: string | null;
}

/**
 * Normalisasi item cast dari format legacy string maupun objek terstruktur.
 */
export function normalizeCastMember(item: unknown): NormalizedCastMember {
  // Tangani format string langsung (format lama)
  if (typeof item === 'string') {
    return { actor: item.trim(), role: null };
  }
  // Tangani format objek dengan fallback properti actor/name dan role/character
  if (item && typeof item === 'object') {
    const obj = item as Record<string, unknown>;
    const actor = String(obj.actor ?? obj.name ?? '').trim();
    const roleRaw = obj.role ?? obj.character;
    const role = roleRaw ? String(roleRaw).trim() : null;
    return { actor, role };
  }
  return { actor: '', role: null };
}

/**
 * Format ringkasan teks jajaran pemeran untuk pratinjau kartu / preview.
 * Contoh: "Reza Rahadian (Habibie), Laura Basuki (Susi Susanti)"
 */
export function formatCastSummary(cast?: unknown[] | null): string {
  // Kembalikan tanda hubung jika daftar pemeran kosong atau bukan array
  if (!Array.isArray(cast) || cast.length === 0) return '-';
  // Petakan tiap elemen pemeran menjadi teks terformat lalu buang entri kosong
  const formatted = cast
    .map((c) => {
      const { actor, role } = normalizeCastMember(c);
      if (!actor) return '';
      return role ? `${actor} (${role})` : actor;
    })
    .filter(Boolean);

  return formatted.length > 0 ? formatted.join(', ') : '-';
}
