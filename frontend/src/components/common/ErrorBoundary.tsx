/**
 * @file ErrorBoundary.tsx
 * Berkas ini mendefinisikan komponen ErrorBoundary berbasis React Class Component untuk menangkap error runtime pada pohon komponen anak.
 * Mencegah seluruh halaman menjadi layar kosong (white screen) dan menyediakan tombol pemulihan bagi pengguna.
 */

// Mengimpor kelas dasar Component serta tipe ErrorInfo dan ReactNode dari React
import { Component, type ErrorInfo, type ReactNode } from 'react';
// Mengimpor ikon peringatan error dan muat ulang dari lucide-react
import { AlertCircle, RefreshCw } from 'lucide-react';

/**
 * Properti (props) untuk komponen ErrorBoundary.
 */
interface ErrorBoundaryProps {
  /** Komponen anak yang dilindungi oleh ErrorBoundary */
  children: ReactNode;
  /** Judul cadangan kustom saat terjadi error pada komponen anak */
  fallbackTitle?: string;
  /** Callback opsional yang dipanggil ketika pengguna menekan tombol muat ulang */
  onReset?: () => void;
}

/**
 * Struktur state internal untuk ErrorBoundary.
 */
interface ErrorBoundaryState {
  /** Menandakan apakah error runtime telah tertangkap */
  hasError: boolean;
  /** Objek Error yang tertangkap untuk kebutuhan diagnostik mode pengembangan */
  error: Error | null;
}

/**
 * Komponen pelindung error (Error Boundary) untuk menangkap pengecualian JavaScript pada fase render/lifecycle anak.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  /** State awal ErrorBoundary sebelum terjadi error */
  public override state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  /**
   * Lifecycle statis React yang mengubah state menjadi mode fallback ketika komponen anak melempar error.
   */
  public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  /**
   * Lifecycle React untuk mencatat detail error dan stack komponen hanya di lingkungan pengembangan (DEV).
   */
  public override componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('Uncaught error caught by ErrorBoundary:', error, errorInfo);
    }
  }

  /**
   * Mengatur ulang status error agar pohon komponen anak dicoba dirender ulang, lalu memanggil callback onReset bila ada.
   */
  public handleReset = (): void => {
    this.setState({ hasError: false, error: null });
    if (this.props.onReset) {
      this.props.onReset();
    }
  };

  /**
   * Merender tampilan fallback ramah pengguna saat error tertangkap, atau meneruskan children secara normal.
   */
  public override render(): ReactNode {
    if (this.state.hasError) {
      return (
        // Kontainer kartu fallback saat terjadi kegagalan render komponen
        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-neutral-800 bg-vercel-card p-8 text-center">
          {/* Ikon indikator error */}
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/30 bg-rose-500/10 text-rose-400">
            <AlertCircle className="h-6 w-6" />
          </div>
          {/* Judul kendala halaman */}
          <h2 className="font-display text-base font-bold text-white">
            {this.props.fallbackTitle || 'Terjadi Kendala pada Halaman Ini'}
          </h2>
          {/* Pesan error teknis (khusus mode DEV) atau pesan aman bagi pengguna produksi */}
          <p className="mt-1.5 max-w-md text-xs text-neutral-400">
            {import.meta.env.DEV && this.state.error?.message
              ? this.state.error.message
              : 'Komponen gagal dimuat. Sesi Anda tetap aman dan Anda dapat mencoba memuat ulang.'}
          </p>
          {/* Tombol aksi untuk mereset ErrorBoundary dan mencoba render ulang */}
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-sinemus-blue px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-sinemus-blue-hover active:scale-[0.98]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Muat Ulang Halaman</span>
          </button>
        </div>
      );
    }

    // Merender komponen anak secara normal apabila tidak terdapat error
    return this.props.children;
  }
}
