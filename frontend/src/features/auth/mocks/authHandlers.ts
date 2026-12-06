/**
 * MSW Request Handlers dan pengontrol state mock untuk domain Auth.
 * Mensimulasikan endpoint login Google, pengambilan profil aktif, pembaruan profil (termasuk
 * aturan kunci permanen nomor WhatsApp), dan logout.
 */

// Mengimpor helper http dan HttpResponse dari Mock Service Worker (MSW)
import { http, HttpResponse } from 'msw';
// Mengimpor tipe pembungkus respons standar API
import type { ApiResponse } from '@/types/api';
// Mengimpor tipe respons login Google, payload update profil, dan entitas User
import type { GoogleAuthResponseData, UpdateProfilePayload, User } from '../types';
// Mengimpor fixture user awal untuk inisialisasi state mock
import { initialMockUser } from './authFixtures';

// Menyimpan state pengguna mock yang sedang aktif di memori selama simulasi berlangsung
let currentMockUser: User = { ...initialMockUser };

// Mengekspor helper untuk mengembalikan state pengguna mock ke kondisi awal (digunakan antar test case)
export function resetMockUser(): void {
  currentMockUser = { ...initialMockUser };
}

// Mengekspor helper untuk mengganti state pengguna mock secara kustom dalam skenario pengujian
export function setMockUser(user: User): void {
  currentMockUser = { ...user };
}

// Mengekspor daftar handler MSW untuk seluruh endpoint HTTP domain Auth
export const authHandlers = [
  // Handler simulasi login Google OAuth2 yang mengembalikan token dan data user aktif
  // Auth: Google Login Mock
  http.post('*/api/v1/auth/google', async () => {
    const responseData: ApiResponse<GoogleAuthResponseData> = {
      success: true,
      message: 'Autentikasi berhasil',
      data: {
        token: 'mock-sanctum-token-xyz123',
        is_new_user: false,
        user: currentMockUser,
      },
      server_time: new Date().toISOString(),
    };

    return HttpResponse.json(responseData, { status: 200 });
  }),

  // Handler simulasi pengambilan data profil pengguna yang sedang login
  // Auth: Current User Profile Mock
  http.get('*/api/v1/auth/me', () => {
    const responseData: ApiResponse<User> = {
      success: true,
      message: 'Data pengguna berhasil diambil',
      data: currentMockUser,
      server_time: new Date().toISOString(),
    };

    return HttpResponse.json(responseData, { status: 200 });
  }),

  // Handler simulasi pembaruan profil dengan normalisasi format nomor +62/62 ke 08 dan guard kunci nomor
  // Auth: Update Profile Mock
  http.put('*/api/v1/user/profile', async ({ request }) => {
    const body = (await request.json()) as UpdateProfilePayload;

    // Menormalisasi awalan nomor telepon Indonesia menjadi format 08xx
    let normalizedPhone = body.phone_number
      ? body.phone_number.trim()
      : currentMockUser.phone_number;
    if (normalizedPhone) {
      if (normalizedPhone.startsWith('+628')) {
        normalizedPhone = '08' + normalizedPhone.substring(4);
      } else if (normalizedPhone.startsWith('628')) {
        normalizedPhone = '08' + normalizedPhone.substring(3);
      }
    }

    // Phone Lock Guard: Jika nomor sudah terkunci dan nomor baru berbeda, tolak
    if (currentMockUser.is_phone_locked && normalizedPhone !== currentMockUser.phone_number) {
      return HttpResponse.json(
        {
          success: false,
          message: 'Nomor WhatsApp sudah terkunci permanen dan tidak dapat diubah',
          server_time: new Date().toISOString(),
        },
        { status: 422 }
      );
    }

    // Menentukan nilai nomor telepon, status penguncian, dan tanggal lahir terbaru
    const updatedPhone = normalizedPhone ?? currentMockUser.phone_number;
    const isLocked = Boolean(updatedPhone) || currentMockUser.is_phone_locked;
    const updatedBirthDate = body.birth_date ?? currentMockUser.birth_date;

    // Memperbarui state pengguna mock di memori
    currentMockUser = {
      ...currentMockUser,
      name: body.name ? body.name.trim() : currentMockUser.name,
      phone_number: updatedPhone,
      is_phone_locked: isLocked,
      birth_date: updatedBirthDate,
      is_profile_completed: Boolean(updatedPhone && updatedBirthDate),
    };

    const responseData: ApiResponse<User> = {
      success: true,
      message: 'Profil berhasil diperbarui',
      data: currentMockUser,
      server_time: new Date().toISOString(),
    };

    return HttpResponse.json(responseData, { status: 200 });
  }),

  // Handler simulasi keluar sesi pengguna (logout)
  // Auth: Logout Mock
  http.post('*/api/v1/auth/logout', () => {
    return HttpResponse.json(
      {
        success: true,
        message: 'Berhasil keluar dari sesi akun',
        server_time: new Date().toISOString(),
      },
      { status: 200 }
    );
  }),
];
