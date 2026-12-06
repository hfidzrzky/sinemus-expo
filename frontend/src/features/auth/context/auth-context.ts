/**
 * Definisi objek React Context untuk autentikasi.
 * Dipisahkan dari AuthContext.tsx agar React Fast Refresh tetap berjalan optimal.
 */

// Mengimpor fungsi createContext dari React untuk membuat wadah state global autentikasi
import { createContext } from 'react';
// Mengimpor kontrak tipe nilai AuthContext
import type { AuthContextValue } from '../types';

// Mengekspor instance AuthContext dengan nilai awal undefined sebelum dibungkus AuthProvider
export const AuthContext = createContext<AuthContextValue | undefined>(undefined);
