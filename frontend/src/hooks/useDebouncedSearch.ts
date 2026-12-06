/**
 * Custom Hook Pencarian Ter-debounce (`useDebouncedSearch.ts`)
 * Mengelola state input pencarian secara responsif di UI sambil menunda pengiriman query
 * ke backend dengan batas panjang karakter minimum.
 */

// Hook inti React untuk state input, memoized handler, dan komputasi derivatif
import { useState, useCallback, useMemo } from 'react';
// Hook debounce generik untuk menunda propagasi teks input pencarian
import { useDebounce } from './useDebounce';

/**
 * Opsi konfigurasi untuk hook `useDebouncedSearch`.
 */
export interface UseDebouncedSearchOptions {
  /** Nilai awal input pencarian */
  initialValue?: string;
  /** Jeda debounce dalam milidetik (default: 350ms) */
  delay?: number;
  /** Panjang karakter minimal untuk memicu pencarian server (default: 2) */
  minChars?: number;
}

/**
 * Struktur nilai dan kontrol yang dikembalikan oleh `useDebouncedSearch`.
 */
export interface UseDebouncedSearchResult {
  /** Nilai string mentah yang terikat langsung ke input UI (responsif instan) */
  inputValue: string;
  /** Nilai string ter-debounce yang siap dikirimkan ke server/API */
  debouncedQuery: string;
  /** Flag penanda apakah pengguna sedang mengetik dan timer debounce sedang aktif */
  isDebouncing: boolean;
  /** Fungsi pembaruan nilai input */
  setInputValue: (val: string) => void;
  /** Fungsi reset pencarian seketika tanpa jeda debounce */
  clearSearch: () => void;
  /** Flag penanda apakah terdapat teks pada input pencarian */
  hasQuery: boolean;
}

/**
 * Headless Hook Pencarian Ter-debounce Produksi (SOLID & Single Responsibility).
 * Memisahkan state input visual (cepat) dengan pemanggilan server query (terjadwal).
 */
export function useDebouncedSearch(
  options: UseDebouncedSearchOptions = {}
): UseDebouncedSearchResult {
  // Ekstrak opsi dengan nilai default untuk initialValue, delay, dan batas minimum karakter
  const { initialValue = '', delay = 350, minChars = 2 } = options;

  // State nilai teks mentah yang langsung ditampilkan pada elemen input
  const [inputValue, setInputValue] = useState<string>(initialValue);
  // Nilai input setelah melewati jeda debounce
  const rawDebounced = useDebounce<string>(inputValue, delay);

  // Normalisasi query:
  // 1. Jika kosong: langsung jadikan '' agar reset katalog seketika.
  // 2. Jika < minChars: kembalikan '' agar tidak membebani server dengan query 1-huruf.
  // 3. Jika >= minChars: kirimkan string yang sudah di-trim.
  const debouncedQuery = useMemo(() => {
    const trimmed = rawDebounced.trim();
    if (!trimmed) return '';
    return trimmed.length >= minChars ? trimmed : '';
  }, [rawDebounced, minChars]);

  // isDebouncing aktif jika nilai input berbeda dengan nilai debounced yang berlaku
  const isDebouncing = useMemo(() => {
    const trimmedInput = inputValue.trim();
    // Jika input kosong dan query kosong, tidak sedang debouncing
    if (!trimmedInput && !debouncedQuery) return false;
    return trimmedInput !== debouncedQuery;
  }, [inputValue, debouncedQuery]);

  // Handler untuk mengosongkan kotak pencarian secara instan
  const clearSearch = useCallback(() => {
    setInputValue('');
  }, []);

  return {
    inputValue,
    debouncedQuery,
    isDebouncing,
    setInputValue,
    clearSearch,
    hasQuery: Boolean(inputValue.trim()),
  };
}
