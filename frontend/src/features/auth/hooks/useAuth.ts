/**
 * Custom Hook pengakses AuthContext.
 * Menyediakan akses tipe-aman terhadap state dan aksi autentikasi di dalam pohon AuthProvider.
 */

// Mengimpor useContext dari React untuk membaca nilai AuthContext
import { useContext } from 'react';
// Mengimpor instance AuthContext
import { AuthContext } from '../context/auth-context';

// Mengimpor tipe nilai AuthContext
import type { AuthContextValue } from '../types';

/**
 * Hook untuk mengakses AuthContext dari dalam AuthProvider tree.
 *
 * Dipisahkan ke file tersendiri (bukan di AuthContext.tsx) agar
 * React Fast Refresh bekerja dengan benar — Fast Refresh hanya
 * mendukung file yang mengeksport components saja, atau hooks saja,
 * tidak keduanya dalam satu file.
 *
 * @throws Error jika dipanggil di luar AuthProvider
 */
// Mengekspor fungsi hook useAuth yang memastikan pemanggilan berada di dalam AuthProvider
export function useAuth(): AuthContextValue {
  // Mengambil nilai context autentikasi saat ini
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth harus digunakan di dalam <AuthProvider>');
  }
  return context;
}
