/**
 * Komponen kerangka tata letak utama (Admin Shell) yang menggabungkan Sidebar persisten, Drawer mobile, TopBar, dan area konten halaman admin.
 */

// Impor React dan useState untuk mengatur status drawer mobile dan lipat sidebar desktop
import React, { useState } from 'react';
// Impor komponen sidebar navigasi admin
import { AdminSidebar } from './AdminSidebar';
// Impor komponen topbar breadcrumb dan logout admin
import { AdminTopBar } from './AdminTopBar';
// Impor tipe User dari modul auth untuk informasi profil admin yang sedang login
import type { User } from '@/features/auth';

/**
 * Properti komponen AdminLayout untuk children halaman, rute aktif, navigasi, data pengguna, dan aksi keluar.
 */
export interface AdminLayoutProps {
  children: React.ReactNode;
  currentPath: string;
  onNavigate: (path: string) => void;
  currentUser: User | null;
  onLogout?: () => void;
}

/**
 * Tata letak utama panel admin yang responsif antara tampilan desktop (collapsible sidebar) dan mobile (slide-over drawer).
 */
export function AdminLayout({
  children,
  currentPath,
  onNavigate,
  currentUser,
  onLogout,
}: AdminLayoutProps): React.JSX.Element {
  // State buka/tutup menu drawer pada layar kecil dan status sidebar terlipat pada layar desktop
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className="flex min-h-screen bg-vercel-black text-neutral-100">
      {/* Desktop Persistent Sidebar */}
      <div
        className={`hidden transition-all duration-300 lg:block lg:flex-shrink-0 ${
          isCollapsed ? 'w-20' : 'w-72'
        }`}
      >
        <div className="sticky top-0 h-screen">
          <AdminSidebar
            currentPath={currentPath}
            onNavigate={onNavigate}
            currentUser={currentUser}
            isCollapsed={isCollapsed}
            onToggleCollapse={() => setIsCollapsed(!isCollapsed)}
          />
        </div>
      </div>

      {/* Mobile Drawer Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          <div
            data-lenis-prevent
            className="relative flex w-72 max-w-full flex-col overflow-y-auto border-r border-neutral-800 bg-vercel-card"
          >
            <AdminSidebar
              currentPath={currentPath}
              onNavigate={onNavigate}
              currentUser={currentUser}
              onCloseMobileMenu={() => setIsMobileMenuOpen(false)}
            />
          </div>
        </div>
      )}

      {/* Main Workspace Area */}
      <div className="flex flex-1 flex-col overflow-x-hidden">
        {/* Top Navbar */}
        <AdminTopBar
          currentPath={currentPath}
          currentUser={currentUser}
          onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
          onLogout={onLogout}
        />

        {/* Authorized Content Body */}
        <main className="flex-1 p-3.5 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
