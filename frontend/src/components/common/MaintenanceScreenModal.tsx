/**
 * @file MaintenanceScreenModal.tsx
 * Berkas ini mendefinisikan komponen pembungkus kondisional untuk menampilkan layar pemeliharaan (`CinemaMaintenanceScreen`).
 * Digunakan ketika status pemeliharaan diterima secara reaktif (misalnya melalui respons HTTP 503 atau flag modal).
 */

// Mengimpor React untuk deklarasi tipe komponen JSX
import React from 'react';
// Mengimpor komponen layar penuh pemeliharaan sinema yang menjadi tampilan inti
import { CinemaMaintenanceScreen } from './CinemaMaintenanceScreen';

/**
 * Properti (props) untuk komponen MaintenanceScreenModal.
 */
export interface MaintenanceScreenModalProps {
  /** Menentukan apakah layar pemeliharaan sedang terbuka/ditampilkan */
  isOpen: boolean;
  /** Pesan pemeliharaan opsional dari backend/admin */
  message?: string;
  /** Timestamp waktu server opsional */
  serverTime?: string;
  /** Nomor kontak WhatsApp admin opsional untuk disisipkan ke layar pemeliharaan */
  whatsappContact?: string;
  /** Callback opsional saat pengguna menekan tombol muat ulang pemeriksaan layanan */
  onRefresh?: () => void;
}

/**
 * Komponen wrapper yang merender `CinemaMaintenanceScreen` hanya ketika prop `isOpen` bernilai true.
 * Mengonversi string nomor WhatsApp sederhana menjadi struktur `publicContact` yang dibutuhkan layar utama.
 */
export function MaintenanceScreenModal({
  isOpen,
  message,
  serverTime,
  whatsappContact,
  onRefresh,
}: MaintenanceScreenModalProps): React.JSX.Element | null {
  // Jangan merender elemen apa pun ke DOM apabila modal pemeliharaan tidak aktif
  if (!isOpen) return null;

  return (
    // Meneruskan seluruh properti yang relevan ke komponen layar pemeliharaan utama
    <CinemaMaintenanceScreen
      message={message}
      serverTime={serverTime}
      publicContact={
        whatsappContact
          ? {
              whatsapp_admin_number: whatsappContact,
              whatsapp_prefill_template: '',
              support_email: '',
              social_media: {},
              operating_hours: '',
            }
          : undefined
      }
      onRefresh={onRefresh}
    />
  );
}
