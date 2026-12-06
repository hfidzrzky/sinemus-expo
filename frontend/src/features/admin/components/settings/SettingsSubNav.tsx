/**
 * Komponen sub-navigasi tab untuk berpindah antar kategori pengaturan sistem pada halaman Pengaturan Admin.
 */

// Pustaka inti React
import React from 'react';
// Ikon Lucide untuk masing-masing tab pengaturan (Kebijakan Bisnis, Kontak Layanan, Kontrol Darurat)
import { Sliders, MessageSquare, ShieldAlert } from 'lucide-react';
// Tipe identifier tab pengaturan yang aktif
import type { SettingsActiveTab } from '../../types';

/**
 * Properti komponen SettingsSubNav.
 */
export interface SettingsSubNavProps {
  /** Tab pengaturan yang sedang aktif ditampilkan. */
  activeTab: SettingsActiveTab;
  /** Callback saat admin mengklik tab pengaturan lain. */
  onTabChange: (tab: SettingsActiveTab) => void;
  /** Menampilkan lencana status 'Aktif' pada tab Kontrol Darurat jika Mode Pemeliharaan menyala. */
  isMaintenanceActive?: boolean;
}

/**
 * Navigasi 3 kartu tab untuk memilih bagian pengaturan sistem admin.
 */
export function SettingsSubNav({
  activeTab,
  onTabChange,
  isMaintenanceActive = false,
}: SettingsSubNavProps): React.JSX.Element {
  // Konfigurasi daftar tab beserta judul, deskripsi, ikon, dan indikator status darurat
  const tabs = [
    {
      id: 'business' as const,
      name: 'Kebijakan Bisnis & Tiket',
      description: 'Seat lock war, durasi sewa VoD, platform fee',
      icon: Sliders,
    },
    {
      id: 'support' as const,
      name: 'Layanan Pengguna & Kontak',
      description: 'Hotline WhatsApp admin, email support, sosmed',
      icon: MessageSquare,
    },
    {
      id: 'emergency' as const,
      name: 'Kontrol Darurat & Keamanan',
      description: 'Mode pemeliharaan, freeze penjualan, audit log',
      icon: ShieldAlert,
      badge: isMaintenanceActive ? 'Aktif' : undefined,
    },
  ];

  // Merender grid 3 kolom tombol tab sub-navigasi
  return (
    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
      {/* Pemetaan setiap item konfigurasi tab menjadi kartu tombol interaktif */}
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`flex flex-col items-start rounded-2xl border p-4 text-left transition-all ${
              isActive
                ? 'border-[#0066FF] bg-[#0066FF]/10 text-white'
                : 'border-neutral-800 bg-vercel-card text-neutral-400 hover:border-neutral-700 hover:text-white'
            }`}
          >
            <div className="flex w-full items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                    isActive ? 'bg-[#0066FF] text-white' : 'bg-neutral-900 text-neutral-400'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-xs font-bold text-white sm:text-sm">{tab.name}</span>
              </div>

              {tab.badge && (
                <span className="animate-pulse rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-bold text-red-400">
                  {tab.badge}
                </span>
              )}
            </div>
            <p className="mt-2 text-[11px] text-neutral-400">{tab.description}</p>
          </button>
        );
      })}
    </div>
  );
}
