"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import { Camera, Video, Image as ImageIcon, RotateCcw, Check, X, Loader2, Scan, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  sampleSweepFrames,
  buildPanoramaFromFrames,
  MAX_PANO_BYTES,
} from '@/lib/pano';

// ─── Types ───────────────────────────────────────────────────────────────────

export interface CameraCaptureResult {
  /** Files captured this session — video / photos / pano */
  files: File[];
  /** Whether the user used only the camera (always true from this component) */
  cameraOnly: true;
}

type Mode = 'video' | 'photo' | 'pano';

interface CameraCaptureProps {
  isOpen: boolean;
  onClose: () => void;
  /** Fired when the user confirms the captured media */
  onCapture: (result: CameraCaptureResult) => void;
  /** Whether video is mandatory (live reviews) */
  requireVideo?: boolean;
  /** Max photos allowed (default 2) */
  maxPhotos?: number;
}

const MAX_VIDEO_SECONDS = 15;
const MAX_VIDEO_BYTES = 4 * 1024 * 1024;
const PANO_SWEEP_FRAMES = 12;
const PANO_SWEEP_INTERVAL_MS = 400;

// ─── Component ───────────────────────────────────────────────────────────────

export default function CameraCapture({
  isOpen,
  onClose,
  onCapture,
  requireVideo = false,
  maxPhotos = 2,
}: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);

  const [mode, setMode] = useState<Mode>('video');
  const [error, setError] = useState<string | null>(null);
  const [isCameraReady, setIsCameraReady] = useState(false);

  // Capture state
  const [isRecording, setIsRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const [capturedVideo, setCapturedVideo] = useState<File | null>(null);
  const [capturedPhotos, setCapturedPhotos] = useState<File[]>([]);
  const [capturedPano, setCapturedPano] = useState<File | null>(null);
  const [isCapturingPano, setIsCapturingPano] = useState(false);
  const [panoProgress, setPanoProgress] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);

  // ─── Start camera stream ──────────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    async function start() {
      try {
        setError(null);
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: 'environment',
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: true,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setIsCameraReady(true);
      } catch (err: any) {
        console.error('[CameraCapture] getUserMedia failed:', err);
        setError(
          err?.name === 'NotAllowedError'
            ? 'Camera access denied. Enable camera in your browser settings.'
            : err?.name === 'NotFoundError'
            ? 'No camera found on this device.'
            : 'Could not start the camera. Please try again.'
        );
      }
    }

    start();

    return () => {
      cancelled = true;
      streamRef.current?.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    };
  }, [isOpen]);

  // ─── Recording timer ──────────────────────────────────────────────────────
  useEffect(() => {
    if (!isRecording) return;
    const t = setInterval(() => {
      setRecordSeconds((s) => {
        const next = s + 1;
        if (next >= MAX_VIDEO_SECONDS) {
          stopRecording();
          return MAX_VIDEO_SECONDS;
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [isRecording]);

  // ─── Video recording ──────────────────────────────────────────────────────
  const startRecording = useCallback(() => {
    if (!streamRef.current) return;
    setError(null);
    recordedChunksRef.current = [];

    try {
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
        ? 'video/webm;codecs=vp9'
        : MediaRecorder.isTypeSupported('video/webm')
        ? 'video/webm'
        : 'video/mp4';

      const recorder = new MediaRecorder(streamRef.current, { mimeType: mime });
      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) recordedChunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: mime });
        const ext = mime.includes('mp4') ? 'mp4' : 'webm';
        const file = new File([blob], `live-video-${Date.now()}.${ext}`, { type: mime });
        if (file.size > MAX_VIDEO_BYTES) {
          setError(`Video is too large (${(file.size / 1024 / 1024).toFixed(1)} MB). Maximum is 4 MB — record a shorter clip.`);
          setCapturedVideo(null);
        } else {
          setCapturedVideo(file);
        }
        setIsRecording(false);
      };
      recorder.start();
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordSeconds(0);
    } catch (err) {
      console.error('[CameraCapture] recorder failed:', err);
      setError('Could not start recording.');
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  }, []);

  // ─── Photo capture ────────────────────────────────────────────────────────
  const capturePhoto = useCallback(async () => {
    if (!videoRef.current) return;
    if (capturedPhotos.length >= maxPhotos) {
      setError(`You can capture a maximum of ${maxPhotos} photos.`);
      return;
    }

    setIsProcessing(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');
      ctx.drawImage(videoRef.current, 0, 0);

      // Compress to ≤ 1 MB
      const blob: Blob = await new Promise((resolve, reject) => {
        const tryQuality = (q: number) => {
          canvas.toBlob(
            (b) => {
              if (!b) return reject(new Error('toBlob failed'));
              if (b.size <= 1024 * 1024 || q <= 0.4) return resolve(b);
              tryQuality(q - 0.1);
            },
            'image/jpeg',
            q
          );
        };
        tryQuality(0.9);
      });

      const file = new File([blob], `live-photo-${Date.now()}.jpg`, { type: 'image/jpeg' });
      setCapturedPhotos((prev) => [...prev, file]);
    } catch (err) {
      console.error('[CameraCapture] photo capture failed:', err);
      setError('Could not capture photo.');
    } finally {
      setIsProcessing(false);
    }
  }, [capturedPhotos.length, maxPhotos]);

  // ─── Pano capture (sweep) ────────────────────────────────────────────────
  const capturePano = useCallback(async () => {
    if (!videoRef.current) return;

    setIsCapturingPano(true);
    setPanoProgress(0);
    setError(null);

    try {
      const frames = await sampleSweepFrames(
        videoRef.current,
        PANO_SWEEP_FRAMES,
        PANO_SWEEP_INTERVAL_MS,
        (p) => setPanoProgress(Math.round(p * 0.5))
      );

      const result = await buildPanoramaFromFrames(frames, (p) =>
        setPanoProgress(50 + Math.round(p * 0.5))
      );

      if (result.blob.size > MAX_PANO_BYTES) {
        throw new Error('Pano is too large. Try a shorter sweep.');
      }

      const file = new File([result.blob], `live-pano-${Date.now()}.jpg`, { type: 'image/jpeg' });
      setCapturedPano(file);
    } catch (err: any) {
      console.error('[CameraCapture] pano failed:', err);
      setError(err?.message || 'Could not build the panorama.');
    } finally {
      setIsCapturingPano(false);
      setPanoProgress(0);
    }
  }, []);

  // ─── Reset / remove ───────────────────────────────────────────────────────
  const resetAll = () => {
    setCapturedVideo(null);
    setCapturedPhotos([]);
    setCapturedPano(null);
    setError(null);
    setRecordSeconds(0);
  };

  const removePhoto = (idx: number) => {
    setCapturedPhotos((prev) => prev.filter((_, i) => i !== idx));
  };

  // ─── Confirm ──────────────────────────────────────────────────────────────
  const canConfirm = () => {
    if (requireVideo && !capturedVideo) return false;
    if (capturedVideo || capturedPhotos.length > 0 || capturedPano) return true;
    return false;
  };

  const handleConfirm = () => {
    const files: File[] = [];
    if (capturedVideo) files.push(capturedVideo);
    files.push(...capturedPhotos);
    if (capturedPano) files.push(capturedPano);
    if (files.length === 0) return;
    onCapture({ files, cameraOnly: true });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black z-[600] flex flex-col"
      >
        {/* Top bar */}
        <div className="flex items-center justify-between p-4 border-b border-white/10 flex-shrink-0">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-[#4ade80]" />
            <h2 className="text-white font-bold text-base md:text-lg">Live Camera Capture</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-white"
            aria-label="Close camera"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera view */}
        <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
          <video
            ref={videoRef}
            muted
            playsInline
            className="w-full h-full object-contain"
          />

          {/* Recording indicator */}
          {isRecording && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-red-500/90 backdrop-blur-md text-white text-xs font-bold px-3 py-1.5 rounded-full">
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              REC {recordSeconds}s / {MAX_VIDEO_SECONDS}s
            </div>
          )}

          {/* Pano sweep guide */}
          {isCapturingPano && (
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
              <div className="text-center">
                <div className="w-20 h-20 rounded-full border-2 border-[#4ade80] border-t-transparent animate-spin mx-auto mb-4" />
                <p className="text-white font-bold mb-1">Sweeping panorama…</p>
                <p className="text-gray-400 text-xs">Slowly rotate your phone left → right</p>
                <div className="w-48 h-1.5 bg-white/10 rounded-full mt-3 overflow-hidden mx-auto">
                  <div
                    className="h-full bg-[#4ade80] transition-all"
                    style={{ width: `${panoProgress}%` }}
                  />
                </div>
                <p className="text-[#4ade80] text-xs font-bold mt-2">{panoProgress}%</p>
              </div>
            </div>
          )}

          {/* Error banner */}
          {error && (
            <div className="absolute bottom-4 left-4 right-4 bg-red-500/90 text-white text-xs font-medium p-3 rounded-xl flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Captured summary overlay */}
          {(capturedVideo || capturedPhotos.length > 0 || capturedPano) && !isRecording && !isCapturingPano && (
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {capturedVideo && (
                <div className="flex items-center gap-2 bg-[#4ade80]/15 border border-[#4ade80]/30 rounded-full pl-3 pr-2 py-1">
                  <Video className="w-3.5 h-3.5 text-[#4ade80]" />
                  <span className="text-[#4ade80] text-xs font-bold">Video ✓</span>
                  <button
                    onClick={() => setCapturedVideo(null)}
                    className="p-1 text-[#4ade80] hover:text-red-400"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
              {capturedPhotos.length > 0 && (
                <div className="flex items-center gap-2 bg-[#4ade80]/15 border border-[#4ade80]/30 rounded-full pl-3 pr-2 py-1">
                  <ImageIcon className="w-3.5 h-3.5 text-[#4ade80]" />
                  <span className="text-[#4ade80] text-xs font-bold">
                    {capturedPhotos.length} photo{capturedPhotos.length > 1 ? 's' : ''} ✓
                  </span>
                  <button
                    onClick={() => setCapturedPhotos([])}
                    className="p-1 text-[#4ade80] hover:text-red-400"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
              {capturedPano && (
                <div className="flex items-center gap-2 bg-[#4ade80]/15 border border-[#4ade80]/30 rounded-full pl-3 pr-2 py-1">
                  <Scan className="w-3.5 h-3.5 text-[#4ade80]" />
                  <span className="text-[#4ade80] text-xs font-bold">Pano ✓</span>
                  <button
                    onClick={() => setCapturedPano(null)}
                    className="p-1 text-[#4ade80] hover:text-red-400"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mode tabs */}
        <div className="flex items-center justify-center gap-2 p-3 border-t border-white/10 flex-shrink-0 bg-[#141414]">
          <button
            onClick={() => setMode('video')}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold ${
              mode === 'video' ? 'bg-[#4ade80] text-black' : 'bg-[#1a1a1a] text-gray-400 hover:text-white'
            }`}
          >
            <Video className="w-4 h-4" /> Video {requireVideo && '*'}
          </button>
          <button
            onClick={() => setMode('photo')}
            disabled={!!capturedPano}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold disabled:opacity-40 ${
              mode === 'photo' ? 'bg-[#4ade80] text-black' : 'bg-[#1a1a1a] text-gray-400 hover:text-white'
            }`}
          >
            <ImageIcon className="w-4 h-4" /> Photo ({capturedPhotos.length}/{maxPhotos})
          </button>
          <button
            onClick={() => setMode('pano')}
            disabled={capturedPhotos.length > 0}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold disabled:opacity-40 ${
              mode === 'pano' ? 'bg-[#4ade80] text-black' : 'bg-[#1a1a1a] text-gray-400 hover:text-white'
            }`}
          >
            <Scan className="w-4 h-4" /> Pano
          </button>
        </div>

        {/* Capture controls */}
        <div className="flex items-center justify-between p-4 border-t border-white/10 flex-shrink-0 bg-[#141414] gap-3">
          <button
            onClick={resetAll}
            className="p-2 text-gray-400 hover:text-white"
            aria-label="Reset"
          >
            <RotateCcw className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-3">
            {mode === 'video' && (
              <button
                onClick={isRecording ? stopRecording : startRecording}
                disabled={!isCameraReady || !!capturedVideo}
                className={`w-16 h-16 rounded-full flex items-center justify-center transition-all disabled:opacity-40 ${
                  isRecording
                    ? 'bg-red-500 scale-95'
                    : 'bg-white hover:scale-105'
                }`}
              >
                {isRecording ? (
                  <div className="w-6 h-6 bg-white rounded-sm" />
                ) : (
                  <Video className="w-7 h-7 text-black" />
                )}
              </button>
            )}
            {mode === 'photo' && (
              <button
                onClick={capturePhoto}
                disabled={!isCameraReady || isProcessing || capturedPhotos.length >= maxPhotos}
                className="w-16 h-16 rounded-full bg-white flex items-center justify-center hover:scale-105 transition-all disabled:opacity-40"
              >
                {isProcessing ? (
                  <Loader2 className="w-6 h-6 text-black animate-spin" />
                ) : (
                  <Camera className="w-7 h-7 text-black" />
                )}
              </button>
            )}
            {mode === 'pano' && (
              <button
                onClick={capturePano}
                disabled={!isCameraReady || isCapturingPano || !!capturedPano}
                className="w-16 h-16 rounded-full bg-white flex items-center justify-center hover:scale-105 transition-all disabled:opacity-40"
              >
                {isCapturingPano ? (
                  <Loader2 className="w-6 h-6 text-black animate-spin" />
                ) : (
                  <Scan className="w-7 h-7 text-black" />
                )}
              </button>
            )}
          </div>

          <button
            onClick={handleConfirm}
            disabled={!canConfirm()}
            className="px-4 py-2 bg-[#4ade80] text-black font-bold text-sm rounded-xl hover:bg-green-400 disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1.5"
          >
            <Check className="w-4 h-4" /> Use
          </button>
        </div>

        {/* Hint bar */}
        <div className="text-center text-gray-500 text-[11px] px-4 pb-3 bg-[#141414] flex-shrink-0">
          {mode === 'video' && (
            <span>Hold steady · 15s max · video is required for Live Wraps</span>
          )}
          {mode === 'photo' && (
            <span>Photo {capturedPhotos.length + 1} of {maxPhotos} · max 2 photos</span>
          )}
          {mode === 'pano' && (
            <span>Single 360° sweep · replaces photos</span>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}