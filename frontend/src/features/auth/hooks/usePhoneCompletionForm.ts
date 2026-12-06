/**
 * Custom Hook Headless untuk formulir pelengkapan nomor WhatsApp dan tanggal lahir.
 * Menangani state input, sinkronisasi dengan data pengguna aktif, validasi format nomor Indonesia,
 * validasi tanggal lahir, serta pengiriman pembaruan profil.
 */

// Mengimpor hook React untuk manajemen state, efek samping, dan memoization handler
import { useState, useEffect, useCallback } from 'react';
// Mengimpor hook useAuth untuk membaca data pengguna dan memanggil aksi updateProfile
import { useAuth } from './useAuth';

// Pola regex validasi nomor telepon Indonesia dengan awalan 08 atau +628 (total 10-14 digit)
const INDONESIA_PHONE_REGEX = /^(08|\+628)[0-9]{8,12}$/;

// Mendefinisikan tipe opsi callback opsional untuk hook usePhoneCompletionForm
interface UsePhoneCompletionFormOptions {
  onSuccess?: () => void;
}

// Mengekspor custom hook pengelola state dan validasi formulir pengisian nomor WhatsApp
export function usePhoneCompletionForm({ onSuccess }: UsePhoneCompletionFormOptions = {}) {
  // Mengambil data pengguna aktif dan fungsi updateProfile dari AuthContext
  const { currentUser, updateProfile } = useAuth();

  // State input nomor WhatsApp dan tanggal lahir yang diinisialisasi dari data pengguna saat ini
  const [phoneNumber, setPhoneNumber] = useState(currentUser?.phone_number || '');
  const [birthDate, setBirthDate] = useState(currentUser?.birth_date || '');
  // State pesan error validasi masing-masing field
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [birthDateError, setBirthDateError] = useState<string | null>(null);
  // State penanda proses penyimpanan sedang berlangsung
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Menyinkronkan state internal formulir apabila objek currentUser diperbarui
  // Sync internal state with currentUser updates
  useEffect(() => {
    if (currentUser) {
      const timer = setTimeout(() => {
        if (currentUser.phone_number) {
          setPhoneNumber(currentUser.phone_number);
        }
        if (currentUser.birth_date) {
          setBirthDate(currentUser.birth_date);
        }
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [currentUser]);

  // Handler perubahan input nomor WhatsApp sekaligus menghapus pesan error field terkait
  const handlePhoneChange = useCallback((value: string) => {
    setPhoneNumber(value);
    setPhoneError(null);
  }, []);

  // Handler perubahan input tanggal lahir sekaligus menghapus pesan error field terkait
  const handleBirthDateChange = useCallback((value: string) => {
    setBirthDate(value);
    setBirthDateError(null);
  }, []);

  // Handler pengiriman formulir dengan validasi nomor WhatsApp dan tanggal lahir sebelum memanggil API
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    let hasError = false;
    // Membersihkan spasi dan tanda hubung sebelum validasi regex
    const cleanPhone = phoneNumber.trim().replace(/\s+/g, '').replace(/-/g, '');

    // 1. Validasi Format Nomor WhatsApp Indonesia
    if (!cleanPhone) {
      setPhoneError('Nomor WhatsApp wajib diisi.');
      hasError = true;
    } else if (!INDONESIA_PHONE_REGEX.test(cleanPhone)) {
      setPhoneError('Format nomor tidak valid. Gunakan awalan 08xx atau +628xx (10-14 digit).');
      hasError = true;
    } else {
      setPhoneError(null);
    }

    // 2. Validasi Tanggal Lahir
    if (!birthDate) {
      setBirthDateError('Tanggal lahir wajib diisi.');
      hasError = true;
    } else {
      const birth = new Date(birthDate);
      const today = new Date();
      if (isNaN(birth.getTime()) || birth >= today) {
        setBirthDateError('Tanggal lahir tidak valid.');
        hasError = true;
      } else {
        setBirthDateError(null);
      }
    }

    if (hasError) return;

    try {
      setIsSubmitting(true);
      await updateProfile({
        phone_number: cleanPhone,
        birth_date: birthDate,
      });
      onSuccess?.();
    } catch {
      // Error sudah ditangani toast di AuthContext
    } finally {
      setIsSubmitting(false);
    }
  };

  // Menentukan apakah nomor WhatsApp sudah terkunci permanen dan apakah modal boleh ditutup
  const isPhoneLocked = Boolean(currentUser?.is_phone_locked);
  const canDismiss = Boolean(currentUser?.phone_number);

  return {
    currentUser,
    phoneNumber,
    setPhoneNumber,
    handlePhoneChange,
    birthDate,
    setBirthDate,
    handleBirthDateChange,
    phoneError,
    setPhoneError,
    birthDateError,
    setBirthDateError,
    isSubmitting,
    isPhoneLocked,
    canDismiss,
    handleSubmit,
  };
}
