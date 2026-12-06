/**
 * PUBLIC API GATEWAY — AUTH HOOKS
 * Berkas barrel untuk mengekspor seluruh custom hooks domain autentikasi.
 */

// Mengekspor hook utama pengakses AuthContext
export { useAuth } from './useAuth';
// Mengekspor hook integrasi tombol dan alur Google Identity Services (GIS)
export { useGoogleIdentityServices } from './useGoogleIdentityServices';
// Mengekspor tipe status proses autentikasi dan return value hook GIS
export type { AuthStatus, UseGoogleIdentityServicesReturn } from './useGoogleIdentityServices';
// Mengekspor hook pengelola form pengisian nomor WhatsApp dan tanggal lahir
export { usePhoneCompletionForm } from './usePhoneCompletionForm';
// Mengekspor hook pengelola form pembaruan profil pengguna pada drawer
export { useUserProfileForm } from './useUserProfileForm';
// Mengekspor hook utilitas pendeteksi tombol Escape untuk menutup modal/drawer
export { useEscapeKey } from './useEscapeKey';
