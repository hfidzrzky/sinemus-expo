import { useState, useEffect, useRef, useCallback } from 'react';
import { Html5Qrcode, type CameraDevice } from 'html5-qrcode';

export interface UseCameraScannerOptions {
  viewportElementId: string;
  onScan: (decodedText: string) => void | Promise<void>;
  cooldownMs?: number; // default 2500ms anti-spam
}

export interface UseCameraScannerReturn {
  isScanning: boolean;
  isCooldown: boolean;
  isPaused: boolean;
  cameraError: string | null;
  availableCameras: CameraDevice[];
  activeCameraId: string | null;
  isTorchOn: boolean;
  hasTorch: boolean;
  startScanner: () => Promise<void>;
  stopScanner: () => Promise<void>;
  switchCamera: () => Promise<void>;
  toggleTorch: () => Promise<void>;
  pauseDecoding: () => void;
  resumeDecoding: () => void;
  resetCooldown: () => void;
}

// Filter out virtual camera software (OBS Virtual Camera, DroidCam, etc.)
const isVirtualCamera = (label: string): boolean => {
  return /obs|virtual|screen|droidcam|iriun|vysor|fake|manycam|splitcam|xsplit|software/i.test(
    label
  );
};

// Normalisasi pesan error dari Html5Qrcode (yang sering melempar string mentah alih-alih Error)
const formatCameraError = (err: unknown): string => {
  const raw =
    err instanceof Error
      ? `${err.name ? `${err.name}: ` : ''}${err.message}`
      : typeof err === 'string'
        ? err
        : '';

  if (/NotAllowedError|PermissionDeniedError|Permission dismissed|Permission denied/i.test(raw)) {
    return 'Izin akses kamera ditolak. Mohon izinkan akses kamera pada browser.';
  }
  if (/NotFoundError|DevicesNotFoundError|Requested device not found/i.test(raw)) {
    return 'Tidak ditemukan perangkat kamera di perangkat ini.';
  }
  if (/NotReadableError|TrackStartError|Could not start video source/i.test(raw)) {
    return 'Kamera sedang digunakan oleh aplikasi lain.';
  }
  return raw.trim() || 'Gagal mengakses kamera perangkat.';
};

export function useCameraScanner({
  viewportElementId,
  onScan,
  cooldownMs = 2500,
}: UseCameraScannerOptions): UseCameraScannerReturn {
  const [isScanning, setIsScanning] = useState(false);
  const [isCooldown, setIsCooldown] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [availableCameras, setAvailableCameras] = useState<CameraDevice[]>([]);
  const [activeCameraId, setActiveCameraId] = useState<string | null>(null);
  const [isTorchOn, setIsTorchOn] = useState(false);
  const [hasTorch, setHasTorch] = useState(false);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isMountedRef = useRef(true);
  const operationIdRef = useRef(0);
  const operationQueueRef = useRef<Promise<void>>(Promise.resolve());
  const availableCamerasRef = useRef<CameraDevice[]>([]);
  const activeCameraIdRef = useRef<string | null>(null);
  const isScanningRef = useRef(false);
  const isCooldownRef = useRef(false);
  const isPausedRef = useRef(false);
  const isProcessingRef = useRef(false);
  const scanEpochRef = useRef(0);
  const cooldownTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const cooldownResolveRef = useRef<(() => void) | null>(null);
  const onScanRef = useRef(onScan);

  useEffect(() => {
    onScanRef.current = onScan;
  }, [onScan]);

  useEffect(() => {
    availableCamerasRef.current = availableCameras;
  }, [availableCameras]);

  useEffect(() => {
    activeCameraIdRef.current = activeCameraId;
  }, [activeCameraId]);

  useEffect(() => {
    isScanningRef.current = isScanning;
  }, [isScanning]);

  const enqueueOperation = useCallback((task: () => Promise<void>): Promise<void> => {
    const next = operationQueueRef.current.then(task, task);
    operationQueueRef.current = next.catch(() => {});
    return next;
  }, []);

  const syncTorchCapability = useCallback(() => {
    if (!scannerRef.current) {
      setHasTorch(false);
      setIsTorchOn(false);
      return;
    }
    try {
      const capabilities = scannerRef.current.getRunningTrackCapabilities() as {
        torch?: boolean;
      };
      setHasTorch(Boolean(capabilities?.torch));
      setIsTorchOn(false);
    } catch {
      setHasTorch(false);
      setIsTorchOn(false);
    }
  }, []);

  const clearCooldownTimer = useCallback(() => {
    if (cooldownTimerRef.current) {
      clearTimeout(cooldownTimerRef.current);
      cooldownTimerRef.current = null;
    }
    if (cooldownResolveRef.current) {
      cooldownResolveRef.current();
      cooldownResolveRef.current = null;
    }
  }, []);

  const handleScanSuccess = useCallback(
    (decodedText: string) => {
      const cleaned = decodedText.trim();
      if (!cleaned || isPausedRef.current || isCooldownRef.current || isProcessingRef.current) {
        return;
      }

      const epoch = ++scanEpochRef.current;
      isCooldownRef.current = true;
      isProcessingRef.current = true;
      setIsCooldown(true);

      clearCooldownTimer();

      const cooldownPromise = new Promise<void>((resolve) => {
        cooldownResolveRef.current = resolve;
        cooldownTimerRef.current = setTimeout(() => {
          cooldownTimerRef.current = null;
          cooldownResolveRef.current = null;
          resolve();
        }, cooldownMs);
      });

      const scanPromise = Promise.resolve()
        .then(() => onScanRef.current(cleaned))
        .catch(() => {});

      void Promise.all([cooldownPromise, scanPromise]).finally(() => {
        if (epoch !== scanEpochRef.current) {
          return;
        }
        isCooldownRef.current = false;
        isProcessingRef.current = false;
        if (isMountedRef.current) {
          setIsCooldown(false);
        }
      });
    },
    [cooldownMs, clearCooldownTimer]
  );

  const pauseDecoding = useCallback(() => {
    isPausedRef.current = true;
    setIsPaused(true);
  }, []);

  const resumeDecoding = useCallback(() => {
    scanEpochRef.current += 1;
    isPausedRef.current = false;
    isCooldownRef.current = false;
    isProcessingRef.current = false;
    clearCooldownTimer();
    setIsPaused(false);
    setIsCooldown(false);
  }, [clearCooldownTimer]);

  const resetCooldown = useCallback(() => {
    scanEpochRef.current += 1;
    isCooldownRef.current = false;
    isProcessingRef.current = false;
    clearCooldownTimer();
    setIsCooldown(false);
  }, [clearCooldownTimer]);

  const stopScanner = useCallback(async () => {
    const opId = ++operationIdRef.current;
    await enqueueOperation(async () => {
      scanEpochRef.current += 1;
      clearCooldownTimer();
      isCooldownRef.current = false;
      isProcessingRef.current = false;
      isPausedRef.current = false;

      if (scannerRef.current) {
        try {
          if (scannerRef.current.isScanning) {
            await scannerRef.current.stop();
          }
          scannerRef.current.clear();
        } catch {
          // Ignore stop error on unmount
        }
        scannerRef.current = null;
      }
      if (isMountedRef.current && opId === operationIdRef.current) {
        setIsPaused(false);
        setIsCooldown(false);
        setIsScanning(false);
        setIsTorchOn(false);
        setHasTorch(false);
      }
    });
  }, [enqueueOperation, clearCooldownTimer]);

  const startScanner = useCallback(async () => {
    const opId = ++operationIdRef.current;
    await enqueueOperation(async () => {
      if (!isMountedRef.current || opId !== operationIdRef.current) return;
      setCameraError(null);

      try {
        const devices = await Html5Qrcode.getCameras();
        if (!isMountedRef.current || opId !== operationIdRef.current) return;

        if (!devices || devices.length === 0) {
          setCameraError('Tidak ditemukan perangkat kamera di perangkat ini.');
          setIsScanning(false);
          return;
        }

        // Filter out virtual/third-party software cameras (e.g. OBS Virtual Camera)
        const physicalDevices = devices.filter((d) => !isVirtualCamera(d.label));
        const usableDevices = physicalDevices.length > 0 ? physicalDevices : devices;
        availableCamerasRef.current = usableDevices;
        setAvailableCameras(usableDevices);

        // Prioritize: 1) Back camera (mobile), 2) Built-in webcam (desktop/laptop), 3) First physical camera
        const preferredCamera =
          usableDevices.find((d) => /back|rear|environment/i.test(d.label)) ||
          usableDevices.find((d) =>
            /integrated|webcam|front|user|facetime|built-in/i.test(d.label)
          ) ||
          usableDevices[0];

        const currentActiveId = activeCameraIdRef.current;
        const isValidActiveId =
          currentActiveId && usableDevices.some((d) => d.id === currentActiveId);
        const selectedId = isValidActiveId ? currentActiveId : preferredCamera.id;
        activeCameraIdRef.current = selectedId;
        setActiveCameraId(selectedId);

        const viewportEl = document.getElementById(viewportElementId);
        if (!viewportEl) {
          setCameraError('Container viewport kamera tidak ditemukan.');
          setIsScanning(false);
          return;
        }

        if (scannerRef.current) {
          if (scannerRef.current.isScanning) {
            await scannerRef.current.stop().catch(() => {});
          }
          try {
            scannerRef.current.clear();
          } catch {
            // Ignore stale clear error
          }
          scannerRef.current = null;
          if (!isMountedRef.current || opId !== operationIdRef.current) return;
        }

        scannerRef.current = new Html5Qrcode(viewportElementId);

        await scannerRef.current.start(
          selectedId,
          {
            fps: 12,
            qrbox: { width: 240, height: 240 },
            aspectRatio: 1.0,
          },
          handleScanSuccess,
          () => {
            // Frame scan error / no QR in frame: no-op
          }
        );

        if (!isMountedRef.current || opId !== operationIdRef.current) {
          if (scannerRef.current) {
            if (scannerRef.current.isScanning) {
              await scannerRef.current.stop().catch(() => {});
            }
            try {
              scannerRef.current.clear();
            } catch {
              // Ignore clear error
            }
            scannerRef.current = null;
          }
          return;
        }

        setIsScanning(true);
        syncTorchCapability();
      } catch (err) {
        if (scannerRef.current) {
          try {
            scannerRef.current.clear();
          } catch {
            // Ignore clear error
          }
          scannerRef.current = null;
        }
        if (!isMountedRef.current || opId !== operationIdRef.current) return;
        setCameraError(formatCameraError(err));
        setIsScanning(false);
        setHasTorch(false);
        setIsTorchOn(false);
      }
    });
  }, [enqueueOperation, viewportElementId, handleScanSuccess, syncTorchCapability]);

  const switchCamera = useCallback(async () => {
    const opId = ++operationIdRef.current;
    await enqueueOperation(async () => {
      if (!isMountedRef.current || opId !== operationIdRef.current) return;

      const cameras = availableCamerasRef.current;
      if (cameras.length <= 1) return;

      const currentIndex = cameras.findIndex((c) => c.id === activeCameraIdRef.current);
      const nextIndex = (currentIndex + 1) % cameras.length;
      const nextCamera = cameras[nextIndex];

      setCameraError(null);

      if (isScanningRef.current && scannerRef.current) {
        try {
          if (scannerRef.current.isScanning) {
            await scannerRef.current.stop();
          }
          if (!isMountedRef.current || opId !== operationIdRef.current) return;

          await scannerRef.current.start(
            nextCamera.id,
            {
              fps: 12,
              qrbox: { width: 240, height: 240 },
              aspectRatio: 1.0,
            },
            handleScanSuccess,
            () => {}
          );

          if (!isMountedRef.current || opId !== operationIdRef.current) return;
          activeCameraIdRef.current = nextCamera.id;
          setActiveCameraId(nextCamera.id);
          setIsScanning(true);
          syncTorchCapability();
        } catch (err) {
          if (!isMountedRef.current || opId !== operationIdRef.current) return;
          setCameraError(formatCameraError(err));
          setIsScanning(false);
          setHasTorch(false);
          setIsTorchOn(false);
        }
      } else {
        activeCameraIdRef.current = nextCamera.id;
        setActiveCameraId(nextCamera.id);
      }
    });
  }, [handleScanSuccess, enqueueOperation, syncTorchCapability]);

  const toggleTorch = useCallback(async () => {
    if (!scannerRef.current || !hasTorch) return;

    try {
      const nextTorch = !isTorchOn;
      await scannerRef.current.applyVideoConstraints({
        advanced: [{ torch: nextTorch } as unknown as MediaTrackConstraintSet],
      });
      setIsTorchOn(nextTorch);
    } catch {
      // Torch not supported on some platforms
    }
  }, [hasTorch, isTorchOn]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      operationIdRef.current += 1;
      if (cooldownTimerRef.current) {
        clearTimeout(cooldownTimerRef.current);
      }
      void enqueueOperation(async () => {
        if (scannerRef.current) {
          if (scannerRef.current.isScanning) {
            await scannerRef.current.stop().catch(() => {});
          }
          try {
            scannerRef.current.clear();
          } catch {
            // Ignore clear errors on unmount
          }
          scannerRef.current = null;
        }
      });
    };
  }, [enqueueOperation]);

  return {
    isScanning,
    isCooldown,
    isPaused,
    cameraError,
    availableCameras,
    activeCameraId,
    isTorchOn,
    hasTorch,
    startScanner,
    stopScanner,
    switchCamera,
    toggleTorch,
    pauseDecoding,
    resumeDecoding,
    resetCooldown,
  };
}
