/**
 * Definisi Tipe Data Domain Auth.
 * Berisi interface dan type TypeScript yang sinkron dengan kontrak API autentikasi dan profil pengguna.
 */

// Mengekspor tipe peran pengguna yang diizinkan pada sistem Sinemus
export type UserRole = 'customer' | 'super_admin';

// Mengekspor struktur objek data profil pengguna dari API
export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  avatar_url: string | null;
  phone_number: string | null;
  is_phone_locked: boolean;
  birth_date: string | null;
  is_profile_completed: boolean;
  created_at: string;
}

// Mengekspor struktur payload permintaan login menggunakan Google OAuth2 ID Token
export interface GoogleAuthPayload {
  id_token: string;
}

// Mengekspor struktur data respons saat autentikasi Google berhasil
export interface GoogleAuthResponseData {
  token: string;
  is_new_user: boolean;
  user: User;
}

// Mengekspor struktur payload untuk memperbarui data profil pengguna
export interface UpdateProfilePayload {
  name?: string;
  birth_date?: string;
  phone_number?: string;
}

// Mengekspor informasi kontekstual opsional untuk menyesuaikan teks pada modal login Google
export interface AuthModalContextInfo {
  badge?: string;
  title?: string;
  description?: string;
}

// Mengekspor kontrak nilai state dan aksi yang disediakan oleh AuthContext
export interface AuthContextValue {
  currentUser: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAuthModalOpen: boolean;
  isPhoneCompletionModalOpen: boolean;
  isProfileDrawerOpen: boolean;
  authModalContext: AuthModalContextInfo | null;
  openAuthModal: (contextInfo?: AuthModalContextInfo | React.SyntheticEvent) => void;
  closeAuthModal: () => void;
  openPhoneCompletionModal: () => void;
  closePhoneCompletionModal: () => void;
  openProfileDrawer: () => void;
  closeProfileDrawer: () => void;
  loginWithGoogleToken: (
    idToken: string,
    onVerified?: (data: GoogleAuthResponseData) => Promise<void> | void
  ) => Promise<GoogleAuthResponseData>;
  updateProfile: (payload: UpdateProfilePayload) => Promise<User>;
  logout: () => void;
}
