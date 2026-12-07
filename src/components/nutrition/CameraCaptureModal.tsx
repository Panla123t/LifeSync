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
      if (!navigator.mediaDevices?.getUserMedia) {
        onClose();
        onFallbackInput();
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
          onClose();
          onFallbackInput();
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
        {!ready && (
          <div className="absolute inset-0 flex items-center justify-center text-white/70 text-xs">
            {locale === 'th' ? 'กำลังเปิดกล้อง...' : 'Opening camera...'}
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
