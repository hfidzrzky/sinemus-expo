/**
 * Custom Hook Headless untuk formulir sunting profil pengguna di UserProfileDrawer.
 * Mengelola state nama dan tanggal lahir, mendeteksi perubahan (dirty state), serta menyimpan pembaruan profil.
 */

// Mengimpor hook useState dan useEffect dari React untuk state form dan sinkronisasi data user
import { useState, useEffect } from 'react';
// Mengimpor hook useAuth untuk mengakses data pengguna aktif dan fungsi updateProfile
import { useAuth } from './useAuth';

// Mendefinisikan tipe opsi callback opsional saat profil berhasil disimpan
interface UseUserProfileFormOptions {
  onSuccess?: () => void;
}

// Mengekspor custom hook pengelola formulir sunting nama dan tanggal lahir pengguna
export function useUserProfileForm({ onSuccess }: UseUserProfileFormOptions = {}) {
  // Mengambil data pengguna aktif dan fungsi updateProfile dari AuthContext
  const { currentUser, updateProfile } = useAuth();

  // State input nama lengkap dan tanggal lahir pengguna
  const [name, setName] = useState(currentUser?.name || '');
  const [birthDate, setBirthDate] = useState(currentUser?.birth_date || '');
  // State penanda proses penyimpanan sedang berjalan
  const [isSaving, setIsSaving] = useState(false);

  // Menyinkronkan nilai form internal setiap kali data currentUser berubah
  // Sync internal state when currentUser changes
  useEffect(() => {
    if (currentUser) {
      const timer = setTimeout(() => {
        setName(currentUser.name);
        setBirthDate(currentUser.birth_date || '');
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [currentUser]);

  // Menghitung apakah ada perubahan pada field nama atau tanggal lahir dibanding data tersimpan
  const isNameChanged = Boolean(currentUser && name.trim() !== currentUser.name);
  const isBirthDateChanged = Boolean(
    currentUser && (birthDate || '') !== (currentUser.birth_date || '')
  );
  const hasChanges = isNameChanged || isBirthDateChanged;

  // Handler penyimpanan perubahan profil ke backend apabila ada perubahan yang valid
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasChanges || !name.trim()) return;

    try {
      setIsSaving(true);
      await updateProfile({
        name: name.trim(),
        birth_date: birthDate || undefined,
      });
      onSuccess?.();
    } catch {
      // Error handled by toast in AuthContext
    } finally {
      setIsSaving(false);
    }
  };

  return {
    name,
    setName,
    birthDate,
    setBirthDate,
    isSaving,
    hasChanges,
    handleSave,
  };
}
