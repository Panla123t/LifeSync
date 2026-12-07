'use client';

import { useEffect, useRef, useState } from 'react';
import { X, Camera, RotateCcw } from 'lucide-react';

interface CameraCaptureModalProps {
  isOpen: boolean;
  locale: 'th' | 'en';
  onClose: () => void;
  onCapture: (file: File) => void;
  onFallbackInput: () => void;
}

export default function CameraCaptureModal({
  isOpen,
  locale,
  onClose,
  onCapture,
  onFallbackInput,
}: CameraCaptureModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [ready, setReady] = useState(false);
  const [cameraError, setCameraError] = useState(false);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setReady(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopStream();
      return;
    }

    let cancelled = false;

    async function startCamera() {
      stopStream();
      setCameraError(false);
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(true);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facingMode } },
          audio: false,
        });

        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
          setReady(true);
        }
      } catch {
        if (!cancelled) {
          setCameraError(true);
        }
      }
    }

    startCamera();

    return () => {
      cancelled = true;
      stopStream();
    };
  }, [isOpen, facingMode]);

  const handleSnap = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `meal-${Date.now()}.jpg`, { type: 'image/jpeg' });
        stopStream();
        onCapture(file);
        onClose();
      },
      'image/jpeg',
      0.9
    );
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-between p-4">
      {/* Top Bar */}
      <div className="w-full max-w-md flex items-center justify-between text-white pt-2">
        <button
          type="button"
          onClick={() => {
            stopStream();
            onClose();
          }}
          className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
          aria-label={locale === 'th' ? 'ปิดกล้อง' : 'Close camera'}
        >
          <X className="h-5 w-5" />
        </button>

        <span className="text-sm font-bold">
          {locale === 'th' ? 'ถ่ายรูปอาหาร' : 'Take Meal Photo'}
        </span>

        <button
          type="button"
          onClick={() => setFacingMode((prev) => (prev === 'environment' ? 'user' : 'environment'))}
          className="p-2.5 rounded-full bg-white/15 hover:bg-white/25 transition-colors cursor-pointer"
          aria-label={locale === 'th' ? 'สลับกล้อง' : 'Switch camera'}
        >
          <RotateCcw className="h-5 w-5" />
        </button>
      </div>

      {/* Live Video Preview */}
      <div className="relative w-full max-w-md flex-1 my-4 rounded-3xl overflow-hidden bg-slate-900 flex items-center justify-center">
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className="w-full h-full object-cover"
        />
        {!ready && !cameraError && (
          <div className="absolute inset-0 flex items-center justify-center text-white/70 text-xs">
            {locale === 'th' ? 'กำลังเปิดกล้อง...' : 'Opening camera...'}
          </div>
        )}
        {cameraError && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center text-white space-y-3 bg-slate-900/95">
            <p className="text-sm font-bold text-amber-300">
              {locale === 'th'
                ? 'เบราว์เซอร์ในแชต LINE ไม่อนุญาตให้เปิดกล้องโดยตรง'
                : 'LINE In-App Browser blocks direct camera access'}
            </p>
            <div className="w-full max-w-xs text-left text-xs text-white/85 bg-white/10 rounded-2xl p-3.5 space-y-1.5 leading-relaxed">
              <p className="font-bold text-white">
                {locale === 'th' ? 'วิธีเปิดในเบราว์เซอร์นอก (เพื่อใช้กล้อง):' : 'How to open in external browser:'}
              </p>
              <p>
                {locale === 'th'
                  ? '1. แตะปุ่ม ⋮ (มุมขวาบน) หรือไอคอนแชร์ (มุมขวาล่าง)'
                  : '1. Tap ⋮ (top-right) or Share icon (bottom-right)'}
              </p>
              <p>
                {locale === 'th'
                  ? '2. เลือก "เปิดด้วยเบราว์เซอร์เริ่มต้น" / "Open in Chrome / Safari"'
                  : '2. Select "Open in default browser / Chrome / Safari"'}
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== 'undefined') {
                    navigator.clipboard?.writeText(window.location.href).catch(() => {});
                  }
                }}
                className="px-3.5 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-bold cursor-pointer"
              >
                {locale === 'th' ? 'คัดลอกลิงก์ไปเปิดใน Chrome' : 'Copy Link for Chrome'}
              </button>
              <button
                type="button"
                onClick={() => {
                  stopStream();
                  onClose();
                  onFallbackInput();
                }}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                {locale === 'th' ? 'เลือกรูปจากอัลบั้มแทน' : 'Choose from Album'}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Shutter Button */}
      <div className="pb-4 flex items-center justify-center">
        <button
          type="button"
          onClick={handleSnap}
          disabled={!ready}
          className="w-18 h-18 rounded-full bg-white border-4 border-emerald-500 flex items-center justify-center shadow-xl active:scale-90 transition-transform disabled:opacity-50 cursor-pointer"
          aria-label={locale === 'th' ? 'ถ่ายภาพ' : 'Capture'}
        >
          <Camera className="h-7 w-7 text-emerald-600" />
        </button>
      </div>
    </div>
  );
}
