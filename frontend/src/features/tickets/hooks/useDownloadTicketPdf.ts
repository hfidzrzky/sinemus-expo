/**
 * Hook Pengunduh PDF E-Tiket (useDownloadTicketPdf)
 * Mengambil file PDF resmi e-tiket dari backend sebagai blob dan memicu unduhan otomatis di browser.
 */

// Hook React untuk melacak status proses unduhan yang sedang berjalan
import { useState } from 'react';
// Utilitas notifikasi toast untuk memberi umpan balik status unduhan ke pengguna
import { toast } from 'sonner';
// Klien HTTP Axios terkonfigurasi untuk komunikasi ke backend API
import apiClient from '@/lib/api-client';

// Ekspor custom hook untuk mengunduh file PDF tiket berdasarkan orderId
export function useDownloadTicketPdf() {
  // State penanda apakah proses pengambilan dan pembuatan file PDF sedang berlangsung
  const [isDownloading, setIsDownloading] = useState(false);

  // Fungsi asinkron untuk mengunduh PDF e-tiket dan mengekstrak nama file dari header respons
  const downloadTicketPdf = async (orderId: string, defaultFilename?: string) => {
    setIsDownloading(true);
    toast.info('Menyiapkan file PDF tiket resmi...');

    try {
      // Minta file PDF dari server dalam format blob biner
      const response = await apiClient.get(`/user/tickets/${orderId}/pdf`, {
        responseType: 'blob',
        headers: {
          Accept: 'application/pdf',
        },
      });

      // Ekstrak nama file dari Content-Disposition jika tersedia
      let filename = defaultFilename || `Sinemus-Ticket-${orderId}.pdf`;
      const disposition = response.headers['content-disposition'];
      if (disposition && typeof disposition === 'string') {
        const matches = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/.exec(disposition);
        if (matches != null && matches[1]) {
          filename = matches[1].replace(/['"]/g, '');
        }
      }

      // Picu unduhan file di browser melalui Object URL sementara lalu bersihkan memori
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);

      toast.success('File PDF tiket berhasil diunduh.');
    } catch {
      toast.error('Gagal mengunduh file PDF. Silakan coba beberapa saat lagi.');
    } finally {
      setIsDownloading(false);
    }
  };

  // Kembalikan fungsi pemicu unduhan dan status loading-nya
  return {
    downloadTicketPdf,
    isDownloading,
  };
}
