/**
 * PUBLIC API GATEWAY — DOMAIN AUTH
 * Satu-satunya pintu ekspor publik untuk tipe, context, API hooks, headless hooks, komponen, dan MSW mock autentikasi.
 */

// Mengekspor seluruh tipe data kontrak autentikasi, payload request, dan nilai context
export type {
  User,
  UserRole,
  GoogleAuthPayload,
  GoogleAuthResponseData,
  UpdateProfilePayload,
  AuthModalContextInfo,
  AuthContextValue,
} from './types';
// Mengekspor tipe status proses dan nilai kembalian hook Google Identity Services
export type { AuthStatus, UseGoogleIdentityServicesReturn } from './hooks';

// Context & Auth Provider
// Mengekspor provider utama state autentikasi dan hook pengakses context-nya
export { AuthProvider } from './context/AuthContext';
export { useAuth } from './hooks/useAuth';

// API Hooks & Queries
// Mengekspor query hook, fungsi fetcher, dan query key untuk data pengguna aktif
export {
  useCurrentUserQuery,
  fetchCurrentUser,
  CURRENT_USER_QUERY_KEY,
} from './api/useCurrentUserQuery';
// Mengekspor mutation hook dan fungsi login dengan Google ID Token
export { useGoogleAuthMutation, loginWithGoogle } from './api/useGoogleAuthMutation';
// Mengekspor mutation hook dan fungsi pembaruan profil pengguna
export { useUpdateProfileMutation, updateUserProfile } from './api/useUpdateProfileMutation';
// Mengekspor mutation hook dan fungsi logout/revokasi sesi token
export { useLogoutMutation, logoutUser } from './api/useLogoutMutation';

// Headless Client Logic & Hooks
// Mengekspor kumpulan custom hook headless untuk GIS, formulir kelengkapan nomor HP, formulir profil, dan tombol Escape
export {
  useGoogleIdentityServices,
  usePhoneCompletionForm,
  useUserProfileForm,
  useEscapeKey,
} from './hooks';

// Presentational & Dialog Components
// Mengekspor komponen modal login Google, modal pengisian nomor WhatsApp, dan drawer profil pengguna
export { GoogleAuthModal } from './components/GoogleAuthModal';
export { PhoneCompletionModal } from './components/PhoneCompletionModal';
export { UserProfileDrawer } from './components/UserProfileDrawer';

// MSW Mocks
// Mengekspor daftar request handler MSW untuk simulasi API autentikasi
export { authHandlers } from './mocks';
