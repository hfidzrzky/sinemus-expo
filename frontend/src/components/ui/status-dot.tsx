/**
 * @file status-dot.tsx
 * Berkas ini mendefinisikan komponen indikator titik status (`StatusDot`) beserta konfigurasi tema, animasi ripple,
 * helper aksesibilitas (`aria-live`, `role="status"`), dan pemetaan warna berdasarkan `state` atau `tone`.
 */

/* eslint-disable react-refresh/only-export-components */
'use client';

// Mengimpor tipe CSSProperties, forwardRef, HTMLAttributes, dan hook useLayoutEffect dari React
import { type CSSProperties, forwardRef, type HTMLAttributes, useLayoutEffect } from 'react';

// Mengimpor utilitas penggabungan class Tailwind
import { cn } from '@/lib/utils';

/**
 * Daftar CSS custom properties (variabel tema terang dan gelap) untuk komponen StatusDot agar terisolasi.
 */
const componentThemeClassName =
  '[--ic-background:#ffffff] [--ic-foreground:#111111] [--ic-primary:#111111] [--ic-secondary:#646b75] [--ic-surface-border:#e9edf2] [--ic-border:#e3e7ec] [--ic-card:#ffffff] [--ic-card-foreground:#111111] [--ic-muted:#f5f7fa] [--ic-muted-foreground:#6d7480] [--ic-accent:#f3f5f8] [--color-accent:var(--ic-accent)] [--color-accent-foreground:var(--ic-accent-foreground)] [--ic-accent-foreground:#111111] [--ic-input:#e3e7ec] [--ic-ring:rgba(17,17,17,0.16)] [--ic-destructive:#dc2626] [--ic-paper:#fcfcfd] [--ic-popover-foreground:#111111] [--ic-brand:#0ea5e9] [--ic-brand-soft:#bae6fd] [--ic-shadow-soft:0_18px_38px_-24px_rgba(15,23,42,0.35)] [--ic-chart-1:oklch(0.52_0.19_254)] [--ic-chart-2:oklch(0.74_0.11_232)] [--ic-chart-3:oklch(0.42_0.16_262)] [--ic-chart-4:oklch(0.84_0.07_228)] [--ic-chart-5:oklch(0.62_0.14_240)] [--color-background:var(--ic-background)] [--color-foreground:var(--ic-foreground)] [--color-primary:var(--ic-primary)] [--color-secondary:var(--ic-secondary)] [--color-border:var(--ic-border)] [--color-card:var(--ic-card)] [--color-card-foreground:var(--ic-card-foreground)] [--color-muted:var(--ic-muted)] [--color-muted-foreground:var(--ic-muted-foreground)] [--color-accent:var(--ic-accent)] [--color-accent-foreground:var(--ic-accent-foreground)] [--color-input:var(--ic-input)] [--color-ring:var(--ic-ring)] [--color-destructive:var(--ic-destructive)] [--color-paper:var(--ic-paper)] [--color-popover-foreground:var(--ic-popover-foreground)] [--color-brand:var(--ic-brand)] [--color-brand-soft:var(--ic-brand-soft)] [--color-chart-1:var(--ic-chart-1)] [--color-chart-2:var(--ic-chart-2)] [--color-chart-3:var(--ic-chart-3)] [--color-chart-4:var(--ic-chart-4)] [--color-chart-5:var(--ic-chart-5)] [--status-dot-neutral:var(--ic-muted-foreground)] [--status-dot-queued:#d1d5db] [--status-dot-canceled:#9ca3af] [--status-dot-active:var(--ic-brand)] [--status-dot-success:#14b8a6] [--status-dot-warning:#f59e0b] [--status-dot-error:var(--ic-destructive)] dark:[--ic-background:#111111] dark:[--ic-foreground:#f6f3ec] dark:[--ic-primary:#f6f3ec] dark:[--ic-secondary:#cbc6bb] dark:[--ic-surface-border:#2a2a25] dark:[--ic-border:#2b2a25] dark:[--ic-card:#111111] dark:[--ic-card-foreground:#f6f3ec] dark:[--ic-muted:#171716] dark:[--ic-muted-foreground:#9a958a] dark:[--ic-accent:#1a1a18] [--color-accent:var(--ic-accent)] [--color-accent-foreground:var(--ic-accent-foreground)] dark:[--ic-accent-foreground:#f6f3ec] dark:[--ic-input:#2b2a25] dark:[--ic-ring:rgba(246,243,236,0.18)] dark:[--ic-destructive:#f87171] dark:[--ic-paper:#171716] dark:[--ic-popover-foreground:#f6f3ec] dark:[--ic-brand:#38bdf8] dark:[--ic-brand-soft:#0c4a6e] dark:[--ic-shadow-soft:0_20px_44px_-28px_rgba(0,0,0,0.6)] dark:[--ic-chart-1:oklch(0.68_0.17_250)] dark:[--ic-chart-2:oklch(0.82_0.09_225)] dark:[--ic-chart-3:oklch(0.58_0.15_260)] dark:[--ic-chart-4:oklch(0.75_0.12_235)] dark:[--ic-chart-5:oklch(0.88_0.06_220)] dark:[--status-dot-success:#2dd4bf] dark:[--status-dot-queued:#9ca3af] dark:[--status-dot-canceled:#6b7280]';

/** ID unik elemen <style> yang disuntikkan ke <head> dokumen */
const STYLE_ID = 'iconiq-status-dot-styles';
/** Durasi satu siklus animasi gelombang ripple dalam detik */
const RIPPLE_DURATION = 2.25;
/** Jeda animasi dua cincin ripple agar efek denyut saling bersambung */
const RIPPLE_DELAYS = [0, RIPPLE_DURATION / 2] as const;

/**
 * Definisi keyframes CSS dan kelas animasi ripple untuk StatusDot dengan dukungan prefers-reduced-motion.
 */
const STATUS_DOT_CSS = `
@keyframes iconiq-status-dot-ripple {
  0% {
    box-shadow: 0 0 0 0 var(--status-dot-ripple-mid);
  }
  72% {
    box-shadow: 0 0 0 var(--status-dot-ripple-spread) var(--status-dot-ripple-end);
  }
  100% {
    box-shadow: 0 0 0 0 var(--status-dot-ripple-end);
  }
}

.iconiq-status-dot-ripple {
  --status-dot-ripple-mid: color-mix(in srgb, var(--status-dot-color) 48%, transparent);
  --status-dot-ripple-end: transparent;
  animation: iconiq-status-dot-ripple 2.25s ease-out infinite;
}

.dark .iconiq-status-dot-ripple {
  --status-dot-ripple-mid: color-mix(in srgb, var(--status-dot-color) 58%, transparent);
}

@media (prefers-reduced-motion: reduce) {
  .iconiq-status-dot-ripple {
    animation: none;
  }
}
`;

/**
 * Variasi nuansa warna semantik yang tersedia pada StatusDot.
 */
type StatusDotTone = 'neutral' | 'active' | 'success' | 'warning' | 'error';

/**
 * Variasi status deployment/proses standar yang didukung oleh StatusDot.
 */
type StatusDotState = 'QUEUED' | 'BUILDING' | 'ERROR' | 'READY' | 'CANCELED';

/**
 * Pilihan ukuran dimensi StatusDot (kecil, sedang, besar).
 */
type StatusDotSize = 'sm' | 'md' | 'lg';

/**
 * Daftar konstanta seluruh state valid pada StatusDot.
 */
const statusDotStates = [
  'QUEUED',
  'BUILDING',
  'ERROR',
  'READY',
  'CANCELED',
] as const satisfies readonly StatusDotState[];

/**
 * Daftar konstanta seluruh tone warna valid pada StatusDot.
 */
const statusDotTones = [
  'neutral',
  'active',
  'success',
  'warning',
  'error',
] as const satisfies readonly StatusDotTone[];

/**
 * Pemetaan konfigurasi variabel warna CSS dan label bawaan untuk setiap tone.
 */
const statusDotToneConfig = {
  neutral: {
    colorVar: 'var(--status-dot-neutral)',
    label: 'Neutral',
  },
  active: {
    colorVar: 'var(--status-dot-active)',
    label: 'Active',
  },
  success: {
    colorVar: 'var(--status-dot-success)',
    label: 'Success',
  },
  warning: {
    colorVar: 'var(--status-dot-warning)',
    label: 'Warning',
  },
  error: {
    colorVar: 'var(--status-dot-error)',
    label: 'Error',
  },
} as const satisfies Record<StatusDotTone, { colorVar: string; label: string }>;

/**
 * Pemetaan konfigurasi tone, label bawaan, status animasi, dan warna khusus untuk setiap state.
 */
const statusDotStateConfig = {
  QUEUED: {
    tone: 'neutral',
    label: 'Queued',
    animate: false,
    colorVar: 'var(--status-dot-queued)',
  },
  BUILDING: { tone: 'warning', label: 'Building', animate: true },
  ERROR: { tone: 'error', label: 'Error', animate: false },
  READY: { tone: 'success', label: 'Ready', animate: false },
  CANCELED: {
    tone: 'neutral',
    label: 'Canceled',
    animate: false,
    colorVar: 'var(--status-dot-canceled)',
  },
} as const satisfies Record<
  StatusDotState,
  {
    tone: StatusDotTone;
    label: string;
    animate: boolean;
    colorVar?: string;
  }
>;

/**
 * Pemetaan dimensi ukuran piksel titik inti, kontainer luar, dan jangkauan penyebaran ripple.
 */
const statusDotSizeConfig = {
  sm: { dot: 6, container: 14, rippleSpread: '7px' },
  md: { dot: 8, container: 20, rippleSpread: '9px' },
  lg: { dot: 10, container: 26, rippleSpread: '11px' },
} as const satisfies Record<
  StatusDotSize,
  { dot: number; container: number; rippleSpread: string }
>;

/**
 * Properti dasar yang dimiliki komponen StatusDot.
 */
type StatusDotBaseProps = {
  /** Mengaktifkan atau menonaktifkan animasi ripple secara eksplisit */
  animate?: boolean;
  /** Menentukan apakah elemen dirender sebagai inline-flex (span) atau block flex (div) */
  inline?: boolean;
  /** Teks label kustom untuk ditampilkan atau dibaca pembaca layar */
  label?: string;
  /** Class CSS tambahan untuk elemen teks label */
  labelClassName?: string;
  /** Menentukan apakah teks label ditampilkan secara visual di sebelah titik status */
  showLabel?: boolean;
  /** Ukuran titik status ('sm', 'md', atau 'lg') */
  size?: StatusDotSize;
} & HTMLAttributes<HTMLElement>;

/**
 * Properti komponen StatusDot yang mewajibkan minimal salah satu dari `state` atau `tone`.
 */
type StatusDotProps = StatusDotBaseProps &
  (
    | { state: StatusDotState; tone?: StatusDotTone }
    | { state?: StatusDotState; tone: StatusDotTone }
  );

/**
 * Struktur hasil resolusi konfigurasi visual StatusDot yang siap dirender.
 */
type ResolvedStatusDotConfig = {
  animate: boolean;
  colorVar: string;
  defaultLabel: string;
  tone: StatusDotTone;
};

/**
 * Menyuntikkan atau memperbarui stylesheet animasi ripple StatusDot ke dalam `<head>` dokumen secara idempoten.
 */
function ensureStatusDotStyles() {
  if (typeof document === 'undefined') {
    return;
  }

  let style = document.getElementById(STYLE_ID) as HTMLStyleElement | null;

  if (!style) {
    style = document.createElement('style');
    style.id = STYLE_ID;
    document.head.appendChild(style);
  }

  style.textContent = STATUS_DOT_CSS;
}

/**
 * Menghitung konfigurasi akhir (animasi, warna CSS, label default, tone) berdasarkan kombinasi props `state`, `tone`, dan `animate`.
 */
function getStatusDotConfig({
  animate,
  state,
  tone,
}: {
  animate?: boolean;
  state?: StatusDotState;
  tone?: StatusDotTone;
}): ResolvedStatusDotConfig {
  if (state) {
    const stateEntry = statusDotStateConfig[state];
    const toneEntry = statusDotToneConfig[stateEntry.tone];

    return {
      animate: animate ?? stateEntry.animate,
      colorVar: 'colorVar' in stateEntry ? stateEntry.colorVar : toneEntry.colorVar,
      defaultLabel: stateEntry.label,
      tone: stateEntry.tone,
    };
  }

  const resolvedTone = tone ?? 'neutral';
  const toneEntry = statusDotToneConfig[resolvedTone];

  return {
    animate: animate ?? resolvedTone === 'active',
    colorVar: toneEntry.colorVar,
    defaultLabel: toneEntry.label,
    tone: resolvedTone,
  };
}

/**
 * Menentukan nama aksesibel (accessible name) dengan memprioritaskan label kustom di atas label bawaan.
 */
function resolveStatusDotAccessibleName(defaultLabel: string, label?: string) {
  return label && label.length > 0 ? label : defaultLabel;
}

/**
 * Menentukan teks nama aksesibel dan label yang perlu dirender secara visual berdasarkan flag `showLabel`.
 */
function resolveStatusDotLabel({
  defaultLabel,
  label,
  showLabel = false,
}: {
  defaultLabel: string;
  label?: string;
  showLabel?: boolean;
}) {
  const accessibleName = resolveStatusDotAccessibleName(defaultLabel, label);

  if (!showLabel) {
    return {
      accessibleName,
      displayLabel: null,
    };
  }

  return {
    accessibleName,
    displayLabel: accessibleName,
  };
}

/**
 * Menghasilkan atribut aksesibilitas ARIA (`role="status"`, `aria-live`, dan `aria-label` bila label tidak tampil visual).
 */
function resolveStatusDotA11yProps({
  accessibleName,
  showVisibleLabel,
}: {
  accessibleName: string;
  showVisibleLabel: boolean;
}) {
  if (showVisibleLabel) {
    return {
      'aria-live': 'polite' as const,
      role: 'status' as const,
    };
  }

  return {
    'aria-label': accessibleName,
    'aria-live': 'polite' as const,
    role: 'status' as const,
  };
}

/**
 * Sub-komponen cincin gelombang ripple animasi di sekitar titik status aktif.
 */
function RippleRing({
  delay,
  dotSize,
  rippleSpread,
}: {
  delay: number;
  dotSize: number;
  rippleSpread: string;
}) {
  return (
    <span
      aria-hidden
      className="iconiq-status-dot-ripple pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full motion-reduce:hidden"
      style={{
        width: dotSize,
        height: dotSize,
        animationDelay: `${delay}s`,
        ['--status-dot-ripple-spread' as string]: rippleSpread,
      }}
    />
  );
}

/**
 * Komponen indikator titik status (`StatusDot`) dengan dukungan forwardRef, animasi ripple opsional, dan label aksesibel.
 */
const StatusDot = forwardRef<HTMLElement, StatusDotProps>(function StatusDot(
  {
    animate,
    className,
    inline = true,
    label,
    labelClassName,
    showLabel = false,
    size = 'md',
    state,
    style,
    tone,
    ...props
  },
  ref
) {
  // Mengambil konfigurasi visual dan ukuran berdasarkan props
  const config = getStatusDotConfig({ animate, state, tone });
  const sizeConfig = statusDotSizeConfig[size];
  // Menentukan teks label aksesibel dan label visual
  const { accessibleName, displayLabel } = resolveStatusDotLabel({
    defaultLabel: config.defaultLabel,
    label,
    showLabel,
  });
  // Menyusun atribut ARIA untuk screen reader
  const a11yProps = resolveStatusDotA11yProps({
    accessibleName,
    showVisibleLabel: Boolean(displayLabel),
  });
  const shouldAnimate = config.animate;

  // Memastikan CSS keyframes ripple sudah disuntikkan ke dokumen sebelum browser melakukan paint
  useLayoutEffect(() => {
    ensureStatusDotStyles();
  }, []);

  // Variabel CSS inline untuk pewarnaan titik status dan gelombang ripple
  const colorStyle = {
    ['--status-dot-color' as string]: config.colorVar,
  } as CSSProperties;

  // Menggabungkan style kustom dari props dengan variabel warna status dot
  const rootStyle = {
    ...style,
    ...colorStyle,
  } as CSSProperties;

  // Konten inti titik status: kontainer ripple + titik inti + label teks opsional
  const dotContent = (
    <>
      {/* Kontainer Titik & Gelombang Ripple */}
      <span
        aria-hidden
        className="relative shrink-0 overflow-visible"
        style={{
          width: sizeConfig.container,
          height: sizeConfig.container,
          ...colorStyle,
        }}
      >
        {/* Merender dua cincin animasi ripple jika animasi aktif */}
        {shouldAnimate
          ? RIPPLE_DELAYS.map((delay) => (
              <RippleRing
                delay={delay}
                dotSize={sizeConfig.dot}
                key={delay}
                rippleSpread={sizeConfig.rippleSpread}
              />
            ))
          : null}
        {/* Titik Inti Berwarna Solid di Tengah Kontainer */}
        <span
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: sizeConfig.dot,
            height: sizeConfig.dot,
            backgroundColor: 'var(--status-dot-color)',
          }}
        />
      </span>
      {/* Teks Label Visual Opsional di Samping Titik Status */}
      {displayLabel ? (
        <span
          className={cn(
            'text-sm font-medium text-[color:var(--ic-muted-foreground)]',
            labelClassName
          )}
        >
          {displayLabel}
        </span>
      ) : null}
    </>
  );

  // Menggabungkan class tema komponen, mode tata letak inline/block, dan class kustom
  const containerClasses = cn(
    componentThemeClassName,
    inline ? 'inline-flex' : 'flex',
    'items-center gap-2',
    className
  );

  // Merender elemen <span> apabila mode inline aktif
  if (inline) {
    return (
      <span
        ref={ref as React.Ref<HTMLSpanElement>}
        className={containerClasses}
        style={rootStyle}
        {...props}
        {...a11yProps}
      >
        {dotContent}
      </span>
    );
  }

  // Merender elemen <div> apabila mode block (non-inline) aktif
  return (
    <div
      ref={ref as React.Ref<HTMLDivElement>}
      className={containerClasses}
      style={rootStyle}
      {...props}
      {...a11yProps}
    >
      {dotContent}
    </div>
  );
});

// Menetapkan displayName komponen untuk kemudahan inspeksi di React DevTools
StatusDot.displayName = 'StatusDot';

// Mengekspor komponen StatusDot beserta fungsi helper dan tabel konfigurasi terkait
export {
  getStatusDotConfig,
  resolveStatusDotAccessibleName,
  resolveStatusDotA11yProps,
  resolveStatusDotLabel,
  StatusDot,
  statusDotSizeConfig,
  statusDotStateConfig,
  statusDotStates,
  statusDotToneConfig,
  statusDotTones,
};
// Mengekspor StatusDot sebagai default export
export default StatusDot;
// Mengekspor tipe-tipe TypeScript untuk properti dan konfigurasi StatusDot
export type {
  ResolvedStatusDotConfig,
  StatusDotProps,
  StatusDotSize,
  StatusDotState,
  StatusDotTone,
};
