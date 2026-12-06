/**
 * Komponen kumpulan kartu metrik KPI utama pada dasbor admin (Omzet, Tiket Event, dan Tiket Film) yang dapat diklik untuk mengganti grafik tren.
 */

// Impor React dan useRef untuk referensi DOM animasi hover kartu
import React, { useRef } from 'react';
// Impor ikon indikator metrik dari lucide-react
import { TrendingUp, Ticket, Film, BarChart2 } from 'lucide-react';
// Impor custom hook useCardHover untuk efek animasi mikro saat kartu di-hover
import { useCardHover } from '@/hooks';
// Impor tipe data statistik dasbor dan jenis metrik grafik aktif
import type { AdminDashboardStats, DashboardMetricType } from '../../types';

/**
 * Properti komponen DashboardKpiCards untuk data statistik, navigasi opsional, dan kontrol metrik aktif.
 */
export interface DashboardKpiCardsProps {
  stats: AdminDashboardStats;
  onNavigate?: (path: string) => void;
  activeMetric?: DashboardMetricType;
  onSelectMetric?: (metric: DashboardMetricType) => void;
}

/**
 * Properti internal untuk merender satu kartu KPI individual.
 */
interface KpiCardItemProps {
  title: string;
  tooltip: string;
  value: string;
  icon: React.ReactNode;
  iconContainerClass: string;
  footerLeft: React.ReactNode;
  isActive: boolean;
  onSelect: () => void;
}

/**
 * Komponen internal satu kartu KPI yang interaktif (mendukung klik dan keyboard Enter/Spasi).
 */
function KpiCardItem({
  title,
  tooltip,
  value,
  icon,
  iconContainerClass,
  footerLeft,
  isActive,
  onSelect,
}: KpiCardItemProps): React.JSX.Element {
  // Referensi elemen kartu untuk mengaplikasikan animasi hover GSAP/CSS via useCardHover
  const cardRef = useRef<HTMLDivElement>(null);
  useCardHover(cardRef, { yOffset: -3, scale: 1.01 });

  return (
    <div
      ref={cardRef}
      data-reveal-item
      role="button"
      tabIndex={0}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
        }
      }}
      className={`group relative cursor-pointer overflow-hidden rounded-2xl border p-3.5 transition-colors sm:p-5 ${
        isActive
          ? 'border-[#0066FF] bg-blue-950/20'
          : 'border-neutral-800 bg-vercel-card hover:border-neutral-700 hover:bg-neutral-900/40'
      }`}
      title={tooltip}
    >
      {/* Baris atas kartu: label metrik dan kotak ikon */}
      <div className="flex items-center justify-between">
        <span className="truncate text-[11px] font-semibold text-neutral-400 sm:text-xs">
          {title}
        </span>
        <div
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border sm:h-9 sm:w-9 sm:rounded-xl ${
            isActive ? 'border-[#0066FF]/40 bg-[#0066FF]/20 text-[#38BDF8]' : iconContainerClass
          }`}
        >
          {icon}
        </div>
      </div>
      {/* Nilai utama KPI dan indikator status grafik aktif */}
      <div className="mt-2 sm:mt-3">
        <h3 className="truncate font-display text-base font-bold tabular-nums text-white sm:text-2xl">
          {value}
        </h3>
        <div className="mt-1 flex items-center justify-between">
          {footerLeft}
          {isActive ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#0066FF]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#38BDF8]">
              <BarChart2 className="h-2.5 w-2.5" />
              <span>Grafik Aktif</span>
            </span>
          ) : (
            <span className="hidden text-[9px] text-neutral-500 group-hover:text-neutral-400 sm:inline">
              Lihat grafik
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Komponen grid 3 kartu KPI utama (Total Omzet, Tiket Event Terjual, Tiket Film Terjual).
 */
export function DashboardKpiCards({
  stats,
  activeMetric = 'revenue',
  onSelectMetric,
}: DashboardKpiCardsProps): React.JSX.Element {
  return (
    <div data-reveal-stagger className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-4">
      {/* Kartu 1: Total Omzet */}
      <KpiCardItem
        title="Total Omzet"
        tooltip="Klik untuk melihat grafik total omzet"
        value={stats.formatted_total_revenue}
        isActive={activeMetric === 'revenue'}
        onSelect={() => onSelectMetric?.('revenue')}
        icon={<TrendingUp className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
        iconContainerClass="border-neutral-800 bg-neutral-900 text-emerald-400"
        footerLeft={
          <p className="flex items-center gap-1 text-[10px] text-emerald-400 sm:text-[11px]">
            <span className="font-semibold">+18.4%</span>
            <span className="hidden text-neutral-500 sm:inline">vs periode lalu</span>
          </p>
        }
      />

      {/* Kartu 2: Tiket Event Terjual */}
      <KpiCardItem
        title="Tiket Event Terjual"
        tooltip="Klik untuk melihat grafik tiket event terjual"
        value={`${(stats.total_tickets_sold ?? 0).toLocaleString('id-ID')} Tiket`}
        isActive={activeMetric === 'event_tickets'}
        onSelect={() => onSelectMetric?.('event_tickets')}
        icon={<Ticket className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
        iconContainerClass="border-neutral-800 bg-neutral-900 text-blue-400"
        footerLeft={
          <p className="truncate text-[10px] text-neutral-400 sm:text-[11px]">
            Okupansi: <strong className="text-white">{stats.average_occupancy_rate ?? 74}%</strong>
          </p>
        }
      />

      {/* Kartu 3: Tiket Film VoD Terjual */}
      <KpiCardItem
        title="Tiket Film Terjual"
        tooltip="Klik untuk melihat grafik tiket film terjual"
        value={`${(stats.total_active_vod_rentals ?? 0).toLocaleString('id-ID')} Tiket`}
        isActive={activeMetric === 'film_tickets'}
        onSelect={() => onSelectMetric?.('film_tickets')}
        icon={<Film className="h-3.5 w-3.5 sm:h-4 sm:w-4" />}
        iconContainerClass="border-neutral-800 bg-neutral-900 text-neutral-300"
        footerLeft={
          <p className="truncate text-[10px] text-neutral-400 sm:text-[11px]">
            Dari <strong className="text-white">{stats.active_movies_count ?? 2} Film</strong>
          </p>
        }
      />
    </div>
  );
}
