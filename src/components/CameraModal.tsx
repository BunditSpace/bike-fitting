import React, { useRef, useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Camera, RefreshCw, X, Timer, AlertCircle } from 'lucide-react';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (imageElement: HTMLImageElement) => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({
  isOpen,
  onClose,
  onCapture
}) => {
  const { t } = useTranslation();
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [countdown, setCountdown] = useState<number | null>(null);
  const [hasCameraError, setHasCameraError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  const startCamera = useCallback(async () => {
    setIsStarting(true);
    setHasCameraError(null);

    // Stop existing stream if any
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }

    try {
      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: { ideal: facingMode },
          width: { ideal: 1920 },
          height: { ideal: 1080 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setHasCameraError(
        err.name === 'NotAllowedError'
          ? t('camera.permissionDenied')
          : t('camera.cameraNotFound')
      );
    } finally {
      setIsStarting(false);
    }
  }, [facingMode, t]);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
      setCountdown(null);
    }

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
        streamRef.current = null;
      }
    };
  }, [isOpen, startCamera]);

  const snapPhoto = () => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0) return;

    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = video.videoWidth;
    tempCanvas.height = video.videoHeight;
    const ctx = tempCanvas.getContext('2d');
    if (!ctx) return;

    // Draw full resolution snapshot
    ctx.drawImage(video, 0, 0, tempCanvas.width, tempCanvas.height);

    const img = new Image();
    img.onload = () => {
      onCapture(img);
      onClose();
    };
    img.src = tempCanvas.toDataURL('image/jpeg', 0.95);
  };

  const handleStartCountdown = (seconds: number) => {
    setCountdown(seconds);
    const interval = setInterval(() => {
      setCountdown(prev => {
        if (prev === null || prev <= 1) {
          clearInterval(interval);
          snapPhoto();
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-4xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 flex items-center justify-between border-b border-slate-800 bg-slate-950/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base">
                {t('camera.title')}
              </h3>
              <p className="text-xs text-slate-400">
                {t('camera.subtitle')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Viewport Area */}
        <div className="relative flex-1 bg-black flex items-center justify-center min-h-[350px] overflow-hidden">
          {hasCameraError ? (
            <div className="text-center p-6 space-y-3">
              <AlertCircle className="w-12 h-12 text-red-400 mx-auto" />
              <p className="text-slate-200 text-sm">{hasCameraError}</p>
              <button
                onClick={startCamera}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-medium"
              >
                {t('camera.tryAgain')}
              </button>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                className="w-full h-full object-contain"
              />

              {/* Lateral Guide Overlay Silhouette */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center opacity-40 border-2 border-dashed border-sky-400/40 m-6 rounded-2xl">
                <div className="text-center text-sky-300 text-xs bg-slate-950/80 px-4 py-2 rounded-xl backdrop-blur-sm">
                  {t('camera.frameGuide')}
                </div>
              </div>

              {/* Big Countdown Overlay */}
              {countdown !== null && (
                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                  <div className="text-8xl font-black text-white font-mono animate-ping">
                    {countdown}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Camera Controls Footer */}
        <div className="p-4 bg-slate-950/90 border-t border-slate-800 flex items-center justify-between gap-4">
          {/* Flip Camera */}
          <button
            onClick={() => setFacingMode(prev => (prev === 'user' ? 'environment' : 'user'))}
            className="flex items-center gap-2 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs transition"
          >
            <RefreshCw className="w-4 h-4" />
            <span className="hidden sm:inline">
              {t('camera.switchCam')}
            </span>
          </button>

          {/* Capture Trigger Buttons */}
          <div className="flex items-center gap-3">
            {/* Timer 3s */}
            <button
              onClick={() => handleStartCountdown(3)}
              disabled={countdown !== null}
              className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Timer className="w-4 h-4 text-emerald-400" />
              <span>3s</span>
            </button>

            {/* Timer 5s */}
            <button
              onClick={() => handleStartCountdown(5)}
              disabled={countdown !== null}
              className="px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition"
            >
              <Timer className="w-4 h-4 text-emerald-400" />
              <span>5s</span>
            </button>

            {/* Snap Button */}
            <button
              onClick={snapPhoto}
              disabled={countdown !== null}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg shadow-emerald-950/50 transition transform active:scale-95"
            >
              <Camera className="w-5 h-5" />
              <span>{t('camera.snapNow')}</span>
            </button>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 text-slate-400 hover:text-white text-xs font-medium"
          >
            {t('common.cancel')}
          </button>
        </div>
      </div>
    </div>
  );
};
