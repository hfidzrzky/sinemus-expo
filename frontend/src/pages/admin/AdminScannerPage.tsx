/**
 * Halaman Mobile QR Gate Scanner untuk petugas venue (AdminScannerPage).
 * Mengelola pemindaian QR e-tiket melalui kamera perangkat maupun input kode manual,
 * validasi ketat per sesi tayang (strict gate), umpan balik audio SFX/suara AI,
 * serta statistik kehadiran dan riwayat log check-in langsung.
 */

// React hooks untuk state, efek samping, memoization, callback stabil, dan ref
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
// Ikon antarmuka untuk navigasi, input manual, keamanan, film, refresh, loading, dan kontrol audio
import {
  ArrowLeft,
  Keyboard,
  ShieldCheck,
  Film,
  RefreshCw,
  Loader2,
  Volume2,
  Volume1,
  VolumeX,
} from 'lucide-react';
// Klien TanStack Query untuk pembaruan optimistik dan invalidasi cache statistik sesi scanner
import { useQueryClient } from '@tanstack/react-query';
// Kelas error terstruktur API untuk memetakan status HTTP 400/404/409/422 dan gangguan jaringan
import { ApiError } from '@/lib/api-client';
// Hook animasi scroll reveal pada komponen halaman scanner
import { useScrollReveal } from '@/hooks';
// Hook kamera scanner, audio feedback, mutasi validasi QR, query sesi operasional, dan komponen UI scanner
import {
  useCameraScanner,
  useScannerAudio,
  useValidateTicketQrMutation,
  useScannerSessionsQuery,
  SCANNER_SESSIONS_QUERY_KEY,
  ScannerViewport,
  ScannerLiveStats,
  ScannerResultCard,
  GateSessionPicker,
  ScannerRecentLogs,
  type ScannerAudioEvent,
  type ScannerScanResult,
  type ScannerSessionItem,
  type ScannerRecentCheckinItem,
  type WrongSessionInfo,
  type DuplicateCheckinInfo,
} from '@/features/admin';

// Kontrak properti komponen AdminScannerPage
export interface AdminScannerPageProps {
  /** Callback navigasi internal SPA kembali ke dashboard atau kelola event */
  onNavigate: (path: string) => void;
}

// Komponen utama halaman QR Gate Scanner untuk check-in penonton di venue
export function AdminScannerPage({ onNavigate }: AdminScannerPageProps): React.JSX.Element {
  // Instance QueryClient untuk memperbarui statistik check-in sesi secara real-time
  const queryClient = useQueryClient();
  // State hasil validasi scan terakhir (success, duplicate, wrong_session, atau invalid)
  const [scanResult, setScanResult] = useState<ScannerScanResult | null>(null);
  // State teks input manual kode tiket (SNM-TKT-XXXX)
  const [manualCode, setManualCode] = useState('');
  // State buka/tutup form input manual kode tiket
  const [isManualInputOpen, setIsManualInputOpen] = useState(false);
  // State ID sesi penayangan yang dipilih petugas secara manual
  const [selectedSessionId, setSelectedSessionId] = useState<number | null>(null);
  // State buka/tutup modal pemilih sesi gerbang (GateSessionPicker)
  const [isSessionPickerOpen, setIsSessionPickerOpen] = useState(false);
  // State daftar maksimal 5 riwayat check-in berhasil terakhir pada sesi ini
  const [recentLogs, setRecentLogs] = useState<ScannerRecentCheckinItem[]>([]);

  // 1. Ambil data sesi screening operasional resmi dari SSOT scanner endpoint
  const {
    data: sessionsData,
    isLoading: isLoadingSessions,
    refetch: refetchSessions,
    isRefetching,
  } = useScannerSessionsQuery({
    scope: 'all',
  });

  // Daftar sesi screening ter-memoisasi dengan fallback array kosong
  const sessions = useMemo(() => sessionsData?.sessions ?? [], [sessionsData]);

  // Otomatis pilih sesi berstatus open_now, closing_soon, atau sesi terdekat jika belum ada pilihan manual
  const activeSession: ScannerSessionItem | null = useMemo(() => {
    if (selectedSessionId !== null) {
      const found = sessions.find((s) => s.id === selectedSessionId);
      if (found) return found;
    }
    const openNowSession = sessions.find((s) => s.gate_status === 'open_now');
    if (openNowSession) return openNowSession;

    const closingSoonSession = sessions.find((s) => s.gate_status === 'closing_soon');
    if (closingSoonSession) return closingSoonSession;

    return sessions[0] ?? null;
  }, [sessions, selectedSessionId]);

  // Mutasi endpoint validasi QR/kode tiket check-in ke server
  const validateMutation = useValidateTicketQrMutation();
  // Hook kontrol mode audio umpan balik scanner (Suara AI + SFX, SFX saja, atau senyap)
  const { audioMode, cycleAudioMode, unlockAudio, playFeedback } = useScannerAudio();
  // Ref pemutar audio agar callback handleValidateHash selalu memanggil fungsi audio terbaru tanpa re-subscribe
  const playFeedbackRef = useRef<(event: ScannerAudioEvent) => void>(() => {});

  // Hook pengelola kamera QR HTML5 dengan cooldown 2 detik antar scan
  const scanner = useCameraScanner({
    viewportElementId: 'gatekeeper-qr-viewport',
    onScan: (hash) => void handleValidateHash(hash),
    cooldownMs: 2000,
  });

  // Menyinkronkan ref playFeedback setiap kali implementasi playFeedback berubah
  useEffect(() => {
    playFeedbackRef.current = playFeedback;
  }, [playFeedback]);

  // Auto-start camera saat halaman pertama kali dibuka
  useEffect(() => {
    void scanner.startScanner();
    return () => {
      void scanner.stopScanner();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Membersihkan kartu hasil scan dan melanjutkan proses decoding kamera
  const handleResetScan = useCallback(() => {
    setScanResult(null);
    scanner.resumeDecoding();
  }, [scanner]);

  // Referensi elemen root untuk animasi scroll reveal
  const pageRef = useRef<HTMLDivElement>(null);
  // Memicu animasi scroll reveal setelah data sesi awal selesai dimuat
  useScrollReveal(pageRef, [isLoadingSessions]);

  // Memvalidasi string hash QR atau kode tiket ke server dan memetakan seluruh skenario hasil check-in
  const handleValidateHash = useCallback(
    async (hash: string) => {
      const trimmed = hash.trim();
      if (!trimmed) return;

      // Jeda decoding kamera selama memproses atau menampilkan hasil
      scanner.pauseDecoding();

      try {
        const res = await validateMutation.mutateAsync({
          qr_hash: trimmed,
          schedule_id: activeSession?.id ?? null,
          strict_schedule: true,
          device_info: `Scanner Mobile Gate (${navigator.userAgent.slice(0, 30)})`,
        });

        const ticket = res;
        const serverTimestamp = res._server_time;

        // Sukses check-in
        setScanResult({
          status: 'success',
          message: 'Tiket valid! Penonton berhasil check-in ke venue.',
          ticket,
          rawHash: trimmed,
          timestamp: serverTimestamp,
        });
        playFeedbackRef.current('success');

        // Catat ke riwayat log masuk gerbang
        setRecentLogs((prev) => [
          {
            id: `${ticket.ticket_code}-${Date.now()}`,
            ticket_code: ticket.ticket_code,
            buyer_name: ticket.buyer_name,
            seat_codes: ticket.seat_codes,
            ticket_quantity: ticket.ticket_quantity,
            scanned_at: ticket.scanned_at,
            studio_name: ticket.studio_name,
          },
          ...prev.slice(0, 4), // Simpan maksimal 5 log terakhir
        ]);

        // Optimistic update pada session aktif di TanStack cache jika ada schedule_stats
        if (ticket.schedule_stats && activeSession) {
          queryClient.setQueryData(
            [...SCANNER_SESSIONS_QUERY_KEY, { scope: 'all' }],
            (old: { sessions: ScannerSessionItem[]; serverTime: string } | undefined) => {
              if (!old) return old;
              return {
                ...old,
                sessions: old.sessions.map((s) => {
                  if (s.id === activeSession.id) {
                    return {
                      ...s,
                      checked_in_count: ticket.schedule_stats!.checked_in_count,
                      tickets_sold: ticket.schedule_stats!.tickets_sold,
                      pending_checkin_count: ticket.schedule_stats!.pending_checkin_count,
                    };
                  }
                  return s;
                }),
              };
            }
          );
        }

        // Sinkronisasi ulang query session
        void queryClient.invalidateQueries({ queryKey: SCANNER_SESSIONS_QUERY_KEY });
      } catch (err: unknown) {
        if (err instanceof ApiError) {
          const isNetworkFailure =
            err.code === 'ERR_NETWORK' || err.code === 'ECONNABORTED' || !err.rawData;

          if (!isNetworkFailure) {
            const resData = err.rawData as {
              message?: string;
              error_code?: string;
              errors?: Record<string, unknown>;
              server_time?: string;
            };
            const status = err.status;
            const msg = resData?.message || err.message;
            const errCode = resData?.error_code;
            const errors = resData?.errors;
            const serverTime = resData?.server_time || new Date().toISOString();

            // Strict Gate: Sesi Berbeda (422 WRONG_SCHEDULE_SESSION)
            if (status === 422 && errCode === 'WRONG_SCHEDULE_SESSION') {
              setScanResult({
                status: 'wrong_session',
                message:
                  msg ||
                  'Tiket terdaftar untuk sesi atau studio yang berbeda. Mohon arahkan penonton.',
                rawHash: trimmed,
                timestamp: serverTime,
                errorCode: errCode,
                httpStatus: status,
                wrongSessionInfo: errors as unknown as WrongSessionInfo,
              });
              playFeedbackRef.current('wrong_session');
              return;
            }

            // Double Check-in (409)
            if (status === 409) {
              setScanResult({
                status: 'duplicate',
                message:
                  msg ||
                  'PERINGATAN: Tiket ini SUDAH DIGUNAKAN sebelumnya! Verifikasi identitas penonton.',
                rawHash: trimmed,
                timestamp: serverTime,
                errorCode: errCode ?? 'TICKET_ALREADY_CHECKED_IN',
                httpStatus: status,
                duplicateInfo: errors as unknown as DuplicateCheckinInfo,
              });
              playFeedbackRef.current('duplicate');
              return;
            }

            // Tiket Tidak Valid / Belum Dibayar / Belum Buka / Sesi Expired (422)
            if (status === 422) {
              setScanResult({
                status: 'invalid',
                message:
                  msg ||
                  'Tiket tidak memenuhi syarat check-in (periksa status pembayaran atau jam buka pintu).',
                rawHash: trimmed,
                timestamp: serverTime,
                errorCode: errCode ?? 'VALIDATION_FAILED',
                httpStatus: status,
              });
              playFeedbackRef.current(errCode === 'CHECKIN_NOT_OPEN_YET' ? 'not_open' : 'invalid');
              return;
            }

            // QR Code Tidak Terdaftar (400 atau 404)
            if (status === 400 || status === 404) {
              setScanResult({
                status: 'invalid',
                message:
                  msg ||
                  'QR Code tidak dikenali atau bukan merupakan tiket resmi Sinemus Indonesia.',
                rawHash: trimmed,
                timestamp: serverTime,
                errorCode: errCode ?? 'TICKET_NOT_FOUND',
                httpStatus: status,
              });
              playFeedbackRef.current('invalid');
              return;
            }

            // Error HTTP lainnya (401, 403, 429, 5xx) tetap tampilkan pesan server yang akurat
            setScanResult({
              status: 'invalid',
              message: msg || 'Terjadi kendala pada server saat memvalidasi tiket.',
              rawHash: trimmed,
              timestamp: serverTime,
              errorCode: errCode ?? err.code ?? `HTTP_${status}`,
              httpStatus: status,
            });
            playFeedbackRef.current('invalid');
            return;
          }

          // Kegagalan jaringan / timeout (benar-benar tidak ada respons server)
          setScanResult({
            status: 'invalid',
            message:
              err.message || 'Gagal memvalidasi tiket. Periksa koneksi internet perangkat scanner.',
            rawHash: trimmed,
            timestamp: new Date().toISOString(),
            errorCode: err.code ?? 'NETWORK_ERROR',
          });
          playFeedbackRef.current('invalid');
          return;
        }

        // Fallback error non-ApiError
        setScanResult({
          status: 'invalid',
          message:
            err instanceof Error && err.message
              ? err.message
              : 'Gagal memvalidasi tiket. Periksa koneksi internet perangkat scanner.',
          rawHash: trimmed,
          timestamp: new Date().toISOString(),
          errorCode: 'UNKNOWN_ERROR',
        });
        playFeedbackRef.current('invalid');
      }
    },
    [activeSession, validateMutation, scanner, queryClient]
  );

  // Handler submit form kode tiket manual untuk verifikasi tanpa kamera
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) return;
    unlockAudio();
    void handleValidateHash(manualCode);
    setManualCode('');
    setIsManualInputOpen(false);
  };

  return (
    <div
      ref={pageRef}
      className="mx-auto flex min-h-[90vh] max-w-md flex-col justify-between space-y-4 pb-8"
    >
      {/* Top Bar Navigation */}
      <div className="space-y-3">
        <div
          data-reveal
          className="-mx-4 -mt-4 flex items-center justify-between border-b border-neutral-800 bg-vercel-card px-4 py-3 sm:mx-0 sm:mt-0 sm:rounded-2xl sm:border"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('/admin/dashboard')}
              className="rounded-xl border border-neutral-800 bg-neutral-900 p-2 text-neutral-400 transition hover:bg-vercel-overlay hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-95"
              aria-label="Kembali ke Dashboard"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                <h1 className="text-xs font-semibold text-white">Gate Scanner</h1>
                <span className="rounded border border-neutral-800 bg-neutral-900 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-neutral-400">
                  Reguler
                </span>
              </div>
              <p className="text-[10px] text-neutral-400">
                {activeSession
                  ? `${activeSession.venue_name} • ${activeSession.studio_name}`
                  : 'Pintu Masuk Screening Reguler'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                cycleAudioMode();
              }}
              className={`flex items-center gap-1 rounded-xl border px-2 py-1.5 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-95 ${
                audioMode === 'voice_and_sfx'
                  ? 'border-sinemus-blue/40 bg-sinemus-blue/15 text-blue-400'
                  : audioMode === 'sfx_only'
                    ? 'border-neutral-800 bg-neutral-900 text-neutral-300 hover:bg-vercel-overlay hover:text-white'
                    : 'border-neutral-800 bg-neutral-900 text-neutral-500 hover:bg-vercel-overlay hover:text-neutral-300'
              }`}
              title={
                audioMode === 'voice_and_sfx'
                  ? 'Mode Audio: Suara AI + SFX'
                  : audioMode === 'sfx_only'
                    ? 'Mode Audio: SFX Saja'
                    : 'Mode Audio: Senyap'
              }
              aria-label="Ubah Mode Audio Scanner"
            >
              {audioMode === 'voice_and_sfx' ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : audioMode === 'sfx_only' ? (
                <Volume1 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">
                {audioMode === 'voice_and_sfx'
                  ? 'Suara'
                  : audioMode === 'sfx_only'
                    ? 'SFX'
                    : 'Senyap'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                void refetchSessions();
              }}
              disabled={isRefetching}
              className="flex items-center gap-1 rounded-xl border border-neutral-800 bg-neutral-900 p-2 text-neutral-400 transition hover:bg-vercel-overlay hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-95 disabled:opacity-50"
              title="Sinkronisasi Ulang Data Sesi"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isRefetching ? 'animate-spin' : ''}`} />
            </button>
            <button
              type="button"
              onClick={() => {
                unlockAudio();
                setIsManualInputOpen(!isManualInputOpen);
              }}
              aria-pressed={isManualInputOpen}
              className={`flex items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-95 ${
                isManualInputOpen
                  ? 'border-sinemus-blue/50 bg-sinemus-blue/15 text-blue-400'
                  : 'border-neutral-800 bg-neutral-900 text-neutral-400 hover:bg-vercel-overlay hover:text-white'
              }`}
              title="Input Manual Kode Tiket"
            >
              <Keyboard className="h-3.5 w-3.5" />
              <span>Manual</span>
            </button>
          </div>
        </div>

        {/* Live Attendance Stats Header (Tanpa Dropdown Overload) */}
        {!isLoadingSessions && activeSession ? (
          /* Panel statistik kehadiran langsung & tombol ganti sesi aktif */
          <ScannerLiveStats
            eventTitle={activeSession.event_title}
            checkedInCount={activeSession.checked_in_count}
            ticketsSold={activeSession.tickets_sold}
            totalCapacity={activeSession.total_seats}
            studioName={activeSession.studio_name}
            venueName={activeSession.venue_name}
            showTime={activeSession.show_time}
            gateStatus={activeSession.gate_status}
            isStrictGate={true}
            onOpenSessionPicker={() => setIsSessionPickerOpen(true)}
          />
        ) : !isLoadingSessions && sessions.length === 0 ? (
          /* Tampilan kosong ketika tidak ada sesi operasional yang aktif */
          <div className="rounded-2xl border border-neutral-800 bg-vercel-card p-5 text-center">
            <Film className="mx-auto mb-2 h-6 w-6 text-neutral-500" />
            <p className="text-xs font-semibold text-white">Tidak Ada Sesi Operasional Aktif</p>
            <p className="mt-1 text-[11px] text-neutral-400">
              Belum ada jadwal penayangan reguler aktif di sistem. Pastikan event dan jadwal telah
              diaktifkan.
            </p>
            <div className="mt-3 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => void refetchSessions()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-1.5 text-xs text-neutral-300 transition hover:bg-vercel-overlay hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98]"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Periksa Jadwal</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/admin/events')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-sinemus-blue px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-sinemus-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98]"
              >
                <span>Kelola Event</span>
              </button>
            </div>
          </div>
        ) : (
          /* Skeleton loading panel statistik sesi */
          <div className="h-28 w-full animate-pulse rounded-2xl border border-neutral-800 bg-vercel-card" />
        )}

        {/* Viewport Kamera QR (Persisten: Tidak Di-unmount untuk kecepatan instan) */}
        <div data-reveal className="relative">
          <ScannerViewport
            viewportElementId="gatekeeper-qr-viewport"
            isScanning={scanner.isScanning}
            isCooldown={scanner.isCooldown || scanResult !== null}
            cameraError={scanner.cameraError}
            hasTorch={scanner.hasTorch}
            isTorchOn={scanner.isTorchOn}
            canSwitchCamera={scanner.availableCameras.length > 1}
            onToggleTorch={() => void scanner.toggleTorch()}
            onSwitchCamera={() => void scanner.switchCamera()}
            onStartScanner={() => void scanner.startScanner()}
          />

          {/* Validating Status Overlay (Visibility of System Status) */}
          {validateMutation.isPending && !scanResult && (
            <div className="absolute inset-0 z-30 flex items-center justify-center p-3">
              <div className="flex items-center gap-2.5 rounded-xl border border-neutral-800 bg-vercel-card/95 px-4 py-3 text-xs font-medium text-white backdrop-blur-md">
                <Loader2 className="h-4 w-4 animate-spin text-sinemus-blue" />
                <span>Memvalidasi QR tiket ke server...</span>
              </div>
            </div>
          )}

          {/* Interactive Result Card Overlay Di Atas Kamera */}
          {scanResult && (
            <div className="animate-in fade-in zoom-in-95 absolute inset-0 z-30 flex items-center justify-center p-3 duration-150">
              <ScannerResultCard
                result={scanResult}
                onReset={handleResetScan}
                autoDismissMs={2500}
              />
            </div>
          )}
        </div>

        {/* Riwayat Scan Terakhir Pada Sesi Ini */}
        <div data-reveal>
          <ScannerRecentLogs logs={recentLogs} />
        </div>

        {/* Manual Code Input Collapsible */}
        {isManualInputOpen && (
          <form
            onSubmit={handleManualSubmit}
            className="space-y-3 rounded-2xl border border-neutral-800 bg-vercel-card p-4 transition-all"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-medium text-white">
                <Keyboard className="h-3.5 w-3.5 text-neutral-400" />
                Input Manual Kode Tiket
              </span>
              <span className="font-mono text-[10px] text-neutral-400">SNM-TKT-XXXX</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={manualCode}
                onChange={(e) => setManualCode(e.target.value.toUpperCase())}
                placeholder="Contoh: SNM-TKT-849201-B8B9"
                className="flex-1 rounded-xl border border-neutral-800 bg-neutral-900 px-3.5 py-2 font-mono text-xs uppercase text-white placeholder-neutral-500 transition focus:border-sinemus-blue focus:outline-none focus:ring-1 focus:ring-sinemus-blue"
              />
              <button
                type="submit"
                disabled={validateMutation.isPending || !manualCode.trim()}
                className="rounded-xl bg-sinemus-blue px-4 py-2 text-xs font-semibold text-white transition hover:bg-sinemus-blue-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sinemus-blue active:scale-[0.98] disabled:opacity-40"
              >
                Verifikasi
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Structured Gate Session Picker Modal / Drawer */}
      {isSessionPickerOpen && (
        <GateSessionPicker
          sessions={sessions}
          selectedSessionId={activeSession?.id ?? null}
          onSelectSession={(session) => {
            setSelectedSessionId(session.id);
            setIsSessionPickerOpen(false);
          }}
          isOpenAsModal={true}
          onCloseModal={() => setIsSessionPickerOpen(false)}
          isLoading={isLoadingSessions}
          serverTime={sessionsData?.serverTime}
        />
      )}

      {/* Production Venue Security Footer */}
      <div className="flex items-center justify-center gap-1.5 py-2 text-[10px] text-neutral-400">
        <ShieldCheck className="h-3.5 w-3.5 text-neutral-400" />
        <span>Sistem Verifikasi E-Tiket Sinemus · Mode Strict Gate Reguler</span>
      </div>
    </div>
  );
}
