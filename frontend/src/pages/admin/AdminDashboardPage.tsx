/**
 * Halaman Executive Control Dashboard untuk Super Admin (AdminDashboardPage).
 * Menampilkan kartu KPI utama, grafik tren omzet/penjualan, leaderboard top performers,
 * daftar pesanan terbaru, serta filter rentang tanggal dan preset periode.
 */

// React dan hook useRef serta useState untuk state filter periode dan tanggal
import React, { useRef, useState } from 'react';
// Ikon tombol aksi cepat dan ikon kalender filter tanggal
import { Film, RefreshCw, Plus, Calendar } from 'lucide-react';
// Query statistik dashboard, query order terbaru, komponen widget dashboard, dan tipe analitik admin
import {
  useDashboardStatsQuery,
  useAdminOrdersQuery,
  DashboardKpiCards,
  RevenueTrendChart,
  RecentOrdersWidget,
  TopPerformersWidget,
  type DashboardPeriod,
  type DashboardMetricType,
  type AdminDashboardStats,
  type AdminOrderItem,
} from '@/features/admin';
// Hook animasi scroll reveal pada blok konten dashboard
import { useScrollReveal } from '@/hooks';

// Kontrak properti komponen AdminDashboardPage
export interface AdminDashboardPageProps {
  /** Callback navigasi internal SPA ke sub-halaman admin */
  onNavigate: (path: string) => void;
}

// Struktur data statistik kosong sebagai fallback aman saat loading atau error
const EMPTY_STATS: AdminDashboardStats = {
  total_revenue: 0,
  formatted_total_revenue: 'Rp 0',
  total_tickets_sold: 0,
  active_movies_count: 0,
  upcoming_events_count: 0,
  average_occupancy_rate: 0,
  total_active_vod_rentals: 0,
  revenue_trends: [],
  top_performers: [],
};

// Daftar opsi preset periode waktu untuk filter cepat analitik dashboard
const PERIOD_OPTIONS: Array<{ label: string; value: DashboardPeriod }> = [
  { label: 'Hari Ini', value: 'today' },
  { label: '7 Hari', value: '7d' },
  { label: '30 Hari', value: '30d' },
  { label: 'Tahun Ini', value: 'year' },
];

// Menghitung rentang tanggal awal dan akhir (format YYYY-MM-DD) berdasarkan preset periode yang dipilih
function calculatePresetDates(period: DashboardPeriod): { start: string; end: string } {
  const end = new Date();
  const start = new Date();

  if (period === 'today') {
    const todayStr = end.toISOString().split('T')[0];
    return { start: todayStr, end: todayStr };
  }
  if (period === '7d') {
    start.setDate(end.getDate() - 7);
  } else if (period === '30d') {
    start.setDate(end.getDate() - 30);
  } else if (period === 'year') {
    start.setFullYear(end.getFullYear(), 0, 1);
  }

  return {
    start: start.toISOString().split('T')[0],
    end: end.toISOString().split('T')[0],
  };
}

// Komponen halaman utama dashboard kontrol admin
export function AdminDashboardPage({ onNavigate }: AdminDashboardPageProps): React.JSX.Element {
  // Rentang tanggal awal default 7 hari terakhir
  const initialDates = calculatePresetDates('7d');
  // State preset periode analitik yang sedang aktif
  const [selectedPeriod, setSelectedPeriod] = useState<DashboardPeriod>('7d');
  // State tanggal mulai filter kustom/preset
  const [startDate, setStartDate] = useState<string>(initialDates.start);
  // State tanggal akhir filter kustom/preset
  const [endDate, setEndDate] = useState<string>(initialDates.end);
  // State metrik grafik yang sedang disorot ('revenue', dll.)
  const [activeMetric, setActiveMetric] = useState<DashboardMetricType>('revenue');

  // Mengambil ringkasan KPI dan tren statistik dari backend sesuai periode & rentang tanggal
  const {
    data: stats,
    isLoading,
    isError,
    refetch,
    isFetching,
  } = useDashboardStatsQuery({
    period: selectedPeriod,
    startDate,
    endDate,
  });

  // Nilai statistik aktif dengan fallback ke EMPTY_STATS bila belum termuat
  const currentStats = stats || EMPTY_STATS;

  // Mengambil 5 transaksi terbaru untuk widget RecentOrdersWidget
  const { data: recentOrdersData, isLoading: isLoadingOrders } = useAdminOrdersQuery({
    per_page: 5,
  });
  // Referensi elemen root dashboard untuk animasi scroll reveal
  const pageRef = useRef<HTMLDivElement>(null);

  // Memicu animasi scroll reveal setelah data statistik dan order terbaru selesai dimuat
  useScrollReveal(pageRef, [isLoading, isLoadingOrders]);

  // Mengubah preset periode sekaligus menyelaraskan input tanggal mulai & akhir
  const handlePeriodChange = (period: DashboardPeriod) => {
    setSelectedPeriod(period);
    if (period !== 'custom') {
      const dates = calculatePresetDates(period);
      setStartDate(dates.start);
      setEndDate(dates.end);
    }
  };

  // Mengubah tanggal mulai secara manual dan memindahkan mode periode ke 'custom'
  const handleStartDateChange = (val: string) => {
    setStartDate(val);
    setSelectedPeriod('custom');
  };

  // Mengubah tanggal akhir secara manual dan memindahkan mode periode ke 'custom'
  const handleEndDateChange = (val: string) => {
    setEndDate(val);
    setSelectedPeriod('custom');
  };

  return (
    <div ref={pageRef} className="space-y-5 sm:space-y-8">
      {/* Top Header & Quick Action Buttons */}
      <div
        data-reveal
        className="flex flex-col gap-3 sm:gap-4 md:flex-row md:items-center md:justify-between"
      >
        <div>
          <h1 className="font-display text-lg font-extrabold tracking-tight text-white sm:text-2xl">
            Executive Control Dashboard
          </h1>
          <p className="mt-0.5 text-[11px] text-neutral-400 sm:mt-1 sm:text-xs">
            Pusat analitik ringkasan omzet penjualan tiket bioskop, sewa film VoD, dan okupansi
            studio.
          </p>
        </div>

        {/* Quick Actions Bar */}
        <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1 sm:flex-wrap sm:gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            disabled={isFetching}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900/60 px-3 py-1.5 text-xs font-semibold text-neutral-300 transition-all hover:bg-neutral-800 hover:text-white disabled:opacity-50 sm:py-2"
            title="Refresh Data"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? 'animate-spin text-neutral-400' : ''}`}
            />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/admin/events/new')}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0066FF] px-3.5 py-1.5 text-xs font-bold text-white transition-all hover:bg-blue-600 sm:py-2"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Event Baru</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/admin/movies/new')}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#0066FF] px-3.5 py-1.5 text-xs font-bold text-white transition-all hover:bg-blue-600 sm:py-2"
          >
            <Film className="h-3.5 w-3.5" />
            <span>Tambah Film</span>
          </button>
        </div>
      </div>

      {/* Global Date Filter Bar */}
      <div
        data-reveal
        className="flex flex-col gap-3 rounded-2xl border border-neutral-800 bg-vercel-card p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4 sm:py-3.5"
      >
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 text-[#0066FF]">
            <Calendar className="h-4 w-4" />
          </div>
          <span className="text-xs font-bold text-white">Filter Tanggal & Periode</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Tanggal Mulai & Tanggal Akhir Picker */}
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="flex items-center gap-1 rounded-xl border border-neutral-800 bg-vercel-elevated px-2.5 py-1.5 text-xs text-neutral-300">
              <Calendar className="h-3.5 w-3.5 text-neutral-500" />
              <span className="text-[10px] text-neutral-500">Dari:</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => handleStartDateChange(e.target.value)}
                className="bg-transparent text-xs text-neutral-200 outline-none [color-scheme:dark]"
              />
            </div>

            <div className="flex items-center gap-1 rounded-xl border border-neutral-800 bg-vercel-elevated px-2.5 py-1.5 text-xs text-neutral-300">
              <span className="text-[10px] text-neutral-500">Sampai:</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => handleEndDateChange(e.target.value)}
                className="bg-transparent text-xs text-neutral-200 outline-none [color-scheme:dark]"
              />
            </div>
          </div>

          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {PERIOD_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handlePeriodChange(opt.value)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  selectedPeriod === opt.value
                    ? 'bg-[#0066FF] text-white'
                    : 'border border-neutral-800 bg-neutral-900/60 text-neutral-400 hover:border-neutral-700 hover:bg-neutral-800 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error Notice */}
      {isError && (
        <div className="flex items-center justify-between rounded-xl border border-red-500/30 bg-red-950/20 p-3.5 text-xs text-red-300 sm:p-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-400" />
            <span>Gagal menyinkronkan data analitik server. Menampilkan data fallback lokal.</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="font-bold underline hover:text-white"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Main Grid: Left 2 Cols (3 KPI Cards + Chart), Right 1 Col (Top Performers Leaderboard) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3 lg:gap-8">
        {/* Left 2 Cols: 3 KPI Cards aligned with Chart below */}
        <div className="space-y-5 sm:space-y-6 lg:col-span-2">
          {isLoading ? (
            /* Skeleton 3 kartu KPI saat statistik awal dimuat */
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 sm:gap-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-24 animate-pulse rounded-2xl border border-neutral-800 bg-vercel-card p-3.5 sm:h-28 sm:p-5"
                />
              ))}
            </div>
          ) : (
            /* Kartu ringkasan metrik KPI utama */
            <DashboardKpiCards
              stats={currentStats}
              activeMetric={activeMetric}
              onSelectMetric={setActiveMetric}
            />
          )}

          {/* Grafik tren pendapatan dan volume penjualan */}
          <div data-reveal>
            <RevenueTrendChart
              trends={currentStats.revenue_trends}
              activeMetric={activeMetric}
              period={selectedPeriod}
              onSelectMetric={setActiveMetric}
            />
          </div>
        </div>

        {/* Right 1 Col: Top Performers Leaderboard Widget */}
        <div data-reveal className="lg:col-span-1">
          <TopPerformersWidget performers={currentStats.top_performers} isLoading={isLoading} />
        </div>
      </div>

      {/* Recent Orders Widget */}
      <div data-reveal>
        <RecentOrdersWidget
          orders={
            (recentOrdersData?.orders as AdminOrderItem[] | undefined) ??
            (stats?.recent_orders as AdminOrderItem[] | undefined) ??
            []
          }
          isLoading={isLoadingOrders}
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}
