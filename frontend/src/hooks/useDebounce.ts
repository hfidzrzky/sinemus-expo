/**
 * Custom Hook Debounce Nilai Generik (`useDebounce.ts`)
 * Menunda pembaruan nilai hingga pengguna berhenti mengubahnya selama durasi jeda tertentu
 * guna menekan pemanggilan API atau kalkulasi berat yang berlebihan.
 */

// Hook inti React untuk menyimpan nilai hasil debounce dan menjadwalkan timer
import { useState, useEffect } from 'react';

/**
 * Headless Hook generik untuk menunda propagasi pembaruan nilai hingga periode delay berlalu.
 * Bersifat type-safe, efisien, dan membersihkan timer secara otomatis saat unmount atau value berubah.
 *
 * @param value Nilai yang ingin didebounce
 * @param delay Durasi jeda debounce dalam milidetik (default: 350ms)
 * @returns Nilai hasil debounce terkini
 */
export function useDebounce<T>(value: T, delay: number = 350): T {
  // State lokal penyimpan nilai terbaru yang telah melewati masa jeda debounce
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  // Jadwalkan pembaruan nilai setelah `delay` ms dan batalkan timer lama jika `value` berubah lebih cepat
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}
