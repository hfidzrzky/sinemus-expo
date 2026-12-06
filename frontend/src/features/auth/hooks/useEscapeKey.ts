/**
 * Custom Hook utilitas untuk menangani penekanan tombol Escape.
 * Digunakan oleh modal dan drawer domain Auth agar dapat ditutup melalui keyboard saat statusnya terbuka.
 */

// Mengimpor hook useEffect dari React untuk mendaftarkan dan membersihkan event listener global
import { useEffect } from 'react';

// Mengekspor hook yang memanggil callback onEscape ketika tombol Escape ditekan dan overlay sedang terbuka
export function useEscapeKey(isOpen: boolean, onEscape: () => void): void {
  // Mendaftarkan listener keydown pada window dan membersihkannya saat dependency berubah atau unmount
  useEffect(() => {
    // Handler untuk memeriksa tombol yang ditekan dan kondisi terbuka
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onEscape();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onEscape]);
}
