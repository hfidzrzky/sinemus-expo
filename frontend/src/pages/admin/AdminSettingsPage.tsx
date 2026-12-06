/**
 * Halaman pengaturan sistem dan tata kelola platform admin (AdminSettingsPage).
 * Mengatur tiga sub-bagian utama melalui navigasi tab: Kebijakan Bisnis (tiket war & durasi VoD),
 * Saluran Bantuan Publik (kontak WhatsApp/email), dan Kontrol Darurat (maintenance mode & pembekuan penjualan).
 */

// React hooks untuk ref kontainer dan state tab pengaturan aktif
import React, { useRef, useState } from 'react';
// Ikon pengaturan, peringatan error, spinner loading, dan muat ulang
import { Settings, AlertTriangle, Loader2, RefreshCw } from 'lucide-react';
// Query pengaturan admin, mutasi per tab, komponen navigasi & form tab, serta tipe konfigurasi
import {
  useAdminSettingsQuery,
  useUpdateBusinessPoliciesMutation,
  useUpdatePublicContactMutation,
  useUpdateEmergencyControlsMutation,
  SettingsSubNav,
  SettingsBusinessTab,
  SettingsSupportTab,
  SettingsEmergencyTab,
  type SettingsActiveTab,
  type BusinessPoliciesConfig,
  type PublicContactConfig,
  type EmergencyControlsConfig,
} from '@/features/admin';
// Hook animasi scroll reveal
import { useScrollReveal } from '@/hooks';

// Kontrak properti komponen AdminSettingsPage
export interface AdminSettingsPageProps {
  /** Callback navigasi opsional antar halaman admin */
  onNavigate?: (path: string) => void;
}

// Komponen halaman pusat pengaturan sistem Sinemus
export function AdminSettingsPage(_props: AdminSettingsPageProps): React.JSX.Element {
  // State tab pengaturan yang sedang aktif ('business', 'support', atau 'emergency')
  const [activeTab, setActiveTab] = useState<SettingsActiveTab>('business');
  // Referensi elemen root untuk animasi scroll reveal
  const pageRef = useRef<HTMLDivElement>(null);

  // Mengambil seluruh konfigurasi sistem beserta metadata audit dari backend
  const { data: settingsData, isLoading, isError, error, refetch } = useAdminSettingsQuery();

  // Memicu animasi scroll reveal saat pemuatan data atau tab aktif berubah
  useScrollReveal(pageRef, [isLoading, isError, activeTab]);

  // Mutasi penyimpanan untuk masing-masing domain pengaturan
  const updateBusinessMutation = useUpdateBusinessPoliciesMutation();
  const updateContactMutation = useUpdatePublicContactMutation();
  const updateEmergencyMutation = useUpdateEmergencyControlsMutation();

  // Handler penyimpanan kebijakan bisnis (maksimal tiket per transaksi, lock kursi, durasi VoD)
  const handleSaveBusiness = async (payload: BusinessPoliciesConfig) => {
    await updateBusinessMutation.mutateAsync(payload);
  };

  // Handler penyimpanan informasi kontak layanan bantuan publik
  const handleSaveContact = async (payload: PublicContactConfig) => {
    await updateContactMutation.mutateAsync(payload);
  };

  // Handler penyimpanan sakelar kontrol darurat (maintenance mode & pembekuan transaksi)
  const handleSaveEmergency = async (payload: EmergencyControlsConfig) => {
    await updateEmergencyMutation.mutateAsync(payload);
  };

  // Tampilan loading saat konfigurasi awal diambil dari server
  if (isLoading) {
    return (
      <div className="flex min-h-[400px] flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-[#0066FF]" />
        <p className="text-xs font-semibold text-neutral-400">
          Memuat konfigurasi sistem Sinemus...
        </p>
      </div>
    );
  }

  // Tampilan error dengan tombol muat ulang jika pengambilan pengaturan gagal
  if (isError || !settingsData) {
    return (
      <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-red-500/20 bg-red-950/10 p-8 text-center">
        <AlertTriangle className="h-10 w-10 text-red-400" />
        <h2 className="mt-3 text-sm font-bold text-white">Gagal Memuat Pengaturan Sistem</h2>
        <p className="mt-1 max-w-md text-xs text-neutral-400">
          {error?.message || 'Terjadi kesalahan saat berkomunikasi dengan server backend.'}
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-neutral-800 px-4 py-2 text-xs font-bold text-white transition-all hover:bg-neutral-700 active:scale-95"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Coba Muat Ulang</span>
        </button>
      </div>
    );
  }

  // Penanda apakah mode pemeliharaan sistem sedang aktif
  const isMaintenanceActive = settingsData.emergency_controls.is_maintenance_mode;

  return (
    <div ref={pageRef} className="space-y-6">
      {/* Top Header */}
      <div data-reveal className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-xl font-extrabold tracking-tight text-white sm:text-2xl">
              Pengaturan Sistem & Tata Kelola
            </h1>
            {isMaintenanceActive && (
              <span className="animate-pulse rounded-full border border-red-500/40 bg-red-500/20 px-2.5 py-0.5 text-[10px] font-bold text-red-400">
                Maintenance Mode
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-neutral-400">
            Pusat kendali kebijakan tiket war, durasi sewa film VoD, saluran bantuan WhatsApp, dan
            proteksi darurat.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-neutral-400">
          <Settings className="h-4 w-4 text-neutral-500" />
          <span>
            Versi: <strong className="text-white">{settingsData.audit_meta.app_version}</strong>
          </span>
        </div>
      </div>

      {/* 3 Tab Navigation Buttons */}
      <div data-reveal>
        <SettingsSubNav
          activeTab={activeTab}
          onTabChange={setActiveTab}
          isMaintenanceActive={isMaintenanceActive}
        />
      </div>

      {/* Active Tab Content */}
      <div data-reveal className="pt-2">
        {activeTab === 'business' && (
          /* Tab 1: Kebijakan batas tiket, durasi kunci kursi, dan masa sewa VoD */
          <SettingsBusinessTab
            initialData={settingsData.business_policies}
            onSave={handleSaveBusiness}
            isSaving={updateBusinessMutation.isPending}
          />
        )}

        {activeTab === 'support' && (
          /* Tab 2: Informasi kontak bantuan publik & WhatsApp layanan penonton */
          <SettingsSupportTab
            initialData={settingsData.public_contact}
            onSave={handleSaveContact}
            isSaving={updateContactMutation.isPending}
          />
        )}

        {activeTab === 'emergency' && (
          /* Tab 3: Kontrol darurat (maintenance mode & pembekuan penjualan) beserta audit meta */
          <SettingsEmergencyTab
            initialData={settingsData.emergency_controls}
            auditMeta={settingsData.audit_meta}
            onSave={handleSaveEmergency}
            isSaving={updateEmergencyMutation.isPending}
          />
        )}
      </div>
    </div>
  );
}
