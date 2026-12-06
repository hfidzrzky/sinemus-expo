/**
 * Entry Point Utama Aplikasi (`main.tsx`)
 * Bertugas menginisialisasi mock API (MSW) secara kondisional jika mode mock aktif,
 * lalu me-render komponen root `App` yang dibungkus `AppProvider` ke elemen `#root`.
 */

// Pustaka inti React untuk membangun antarmuka dan mengaktifkan StrictMode
import React from 'react';
// Renderer DOM React 18+ untuk melakukan mounting aplikasi ke browser
import ReactDOM from 'react-dom/client';
// Provider tingkat aplikasi (React Query, Auth, dan notifikasi Toast)
import { AppProvider } from '@/providers/app-provider';
// Komponen root aplikasi beserta konfigurasi peruteannya
import App from './App';
// Stylesheet global Tailwind CSS dan token tema antarmuka
import './index.css';

/**
 * Mengaktifkan Mock Service Worker (MSW) di browser apabila variabel
 * lingkungan `VITE_ENABLE_MOCK` bernilai `'true'`.
 */
async function enableMocking(): Promise<void> {
  if (import.meta.env.VITE_ENABLE_MOCK !== 'true') {
    return;
  }

  // Impor worker MSW secara dinamis agar tidak masuk ke bundle produksi non-mock
  const { worker } = await import('@/mocks/browser');
  await worker.start({
    // Request di luar daftar handler mock diteruskan apa adanya ke jaringan
    onUnhandledRequest: 'bypass',
  });
}

// Jalankan proses inisialisasi mocking terlebih dahulu sebelum mounting pohon React
enableMocking().then(() => {
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      {/* Pembungkus provider global untuk query cache, autentikasi, dan toast */}
      <AppProvider>
        {/* Komponen root aplikasi */}
        <App />
      </AppProvider>
    </React.StrictMode>
  );
});
