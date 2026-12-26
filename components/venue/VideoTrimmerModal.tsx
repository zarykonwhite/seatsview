"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scissors, X, Play, Pause, Check } from 'lucide-react';

interface VideoTrimmerModalProps {
  isOpen: boolean;
  file: File | null;
  durationSec: number;
  maxDurationSec?: number; // default 15
  onConfirm: (startSec: number, endSec: number) => void;
  onCancel: () => void;
}

export default function VideoTrimmerModal({
  isOpen,
  file,
  durationSec,
  maxDurationSec = 15,
  onConfirm,
  onCancel,
}: VideoTrimmerModalProps) {
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(Math.min(maxDurationSec, durationSec));
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);

  // Create object URL for the file when modal opens
  useEffect(() => {
    if (!isOpen || !file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [isOpen, file]);

  // Reset ranges when duration changes
  useEffect(() => {
    if (isOpen && durationSec > 0) {
      setStart(0);
      setEnd(Math.min(maxDurationSec, durationSec));
    }
  }, [isOpen, durationSec, maxDurationSec]);

  // Animate playhead
  const tick = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    setCurrentTime(v.currentTime);
    if (v.currentTime >= end) {
      v.pause();
      v.currentTime = start;
      setIsPlaying(false);
      return;
    }
    if (isPlaying) {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [end, start, isPlaying]);

  useEffect(() => {
    if (isPlaying) {
      rafRef.current = requestAnimationFrame(tick);
    } else if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
    }
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, tick]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (isPlaying) {
      v.pause();
      setIsPlaying(false);
    } else {
      if (v.currentTime < start || v.currentTime >= end) {
        v.currentTime = start;
      }
      v.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  // Convert mouse/touch X to seconds
  const xToTime = (clientX: number): number => {
    const el = timelineRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return pct * durationSec;
  };

  // Drag state
  const dragging = useRef<'start' | 'end' | 'playhead' | null>(null);

  const startDrag = (kind: 'start' | 'end' | 'playhead', e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    dragging.current = kind;
  };

  const onMove = useCallback(
    (clientX: number) => {
      if (!dragging.current) return;
      const t = xToTime(clientX);
      if (dragging.current === 'start') {
        const newStart = Math.max(0, Math.min(t, end - 0.5, durationSec - 0.5));
        const clampedStart = Math.max(0, Math.min(newStart, durationSec - 1));
        const cappedEnd = Math.min(end, clampedStart + maxDurationSec);
        setStart(clampedStart);
        setEnd(cappedEnd);
      } else if (dragging.current === 'end') {
        const newEnd = Math.min(durationSec, Math.max(t, start + 0.5));
        setEnd(Math.min(newEnd, start + maxDurationSec));
      } else if (dragging.current === 'playhead') {
        const v = videoRef.current;
        if (v) v.currentTime = Math.max(start, Math.min(end, t));
      }
    },
    [durationSec, maxDurationSec, start, end]
  );

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => onMove(e.clientX);
    const onTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) onMove(e.touches[0].clientX);
    };
    const onUp = () => {
      dragging.current = null;
    };
    document.addEventListener('mousemove', onMouseMove);
    document.addEventListener('touchmove', onTouchMove, { passive: false });
    document.addEventListener('mouseup', onUp);
    document.addEventListener('touchend', onUp);
    return () => {
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('touchmove', onTouchMove);
      document.removeEventListener('mouseup', onUp);
      document.removeEventListener('touchend', onUp);
    };
  }, [onMove]);

  // Keyboard: Escape closes
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onCancel]);

  const fmt = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  const selectionDuration = end - start;
  const startPct = (start / durationSec) * 100;
  const endPct = (end / durationSec) * 100;
  const playheadPct = (currentTime / durationSec) * 100;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[500]"
            onClick={onCancel}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[95%] max-w-lg bg-[#141414] border border-white/10 rounded-2xl p-5 z-[501] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Scissors className="w-5 h-5 text-[#4ade80]" />
                <h3 className="text-white font-bold text-lg">Trim your video</h3>
              </div>
              <button onClick={onCancel} className="p-1.5 text-gray-400 hover:text-white" aria-label="Close">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-gray-400 text-sm mb-4">
              Your video is <strong className="text-white">{fmt(durationSec)}</strong> long.
              Pick a section of up to <strong className="text-[#4ade80]">{maxDurationSec} seconds</strong>.
            </p>

            {/* Video preview */}
            <div className="relative bg-black rounded-xl overflow-hidden mb-4 aspect-video">
              {previewUrl && (
                <video
                  ref={videoRef}
                  src={previewUrl}
                  playsInline
                  muted
                  className="w-full h-full object-contain"
                  onLoadedMetadata={() => {
                    const v = videoRef.current;
                    if (v) v.currentTime = start;
                  }}
                />
              )}
              {/* Play button overlay */}
              <button
                onClick={togglePlay}
                className="absolute inset-0 flex items-center justify-center bg-black/30 hover:bg-black/50 transition-colors"
                aria-label={isPlaying ? 'Pause' : 'Play'}
              >
                <div className="w-14 h-14 rounded-full bg-[#4ade80] flex items-center justify-center">
                  {isPlaying ? (
                    <Pause className="w-6 h-6 text-black fill-black" />
                  ) : (
                    <Play className="w-6 h-6 text-black fill-black ml-0.5" />
                  )}
                </div>
              </button>
            </div>

            {/* Timeline */}
            <div className="mb-4">
              <div
                ref={timelineRef}
                className="relative h-12 bg-[#0f0f0f] rounded-lg border border-white/10 select-none cursor-pointer"
              >
                {/* Selected region */}
                <div
                  className="absolute top-0 bottom-0 bg-[#4ade80]/20 border-l-2 border-r-2 border-[#4ade80]"
                  style={{ left: `${startPct}%`, width: `${endPct - startPct}%` }}
                />

                {/* Start handle */}
                <div
                  onMouseDown={(e) => startDrag('start', e)}
                  onTouchStart={(e) => startDrag('start', e)}
                  className="absolute top-0 bottom-0 w-2 bg-[#4ade80] cursor-ew-resize rounded-l"
                  style={{ left: `calc(${startPct}% - 4px)` }}
                />

                {/* End handle */}
                <div
                  onMouseDown={(e) => startDrag('end', e)}
                  onTouchStart={(e) => startDrag('end', e)}
                  className="absolute top-0 bottom-0 w-2 bg-[#4ade80] cursor-ew-resize rounded-r"
                  style={{ left: `calc(${endPct}% - 4px)` }}
                />

                {/* Playhead */}
                <div
                  onMouseDown={(e) => startDrag('playhead', e)}
                  onTouchStart={(e) => startDrag('playhead', e)}
                  className="absolute top-0 bottom-0 w-0.5 bg-white cursor-grab shadow"
                  style={{ left: `${playheadPct}%` }}
                />
              </div>

              <div className="flex justify-between text-[10px] text-gray-500 mt-1">
                <span>{fmt(0)}</span>
                <span>{fmt(durationSec / 2)}</span>
                <span>{fmt(durationSec)}</span>
              </div>
            </div>

            {/* Info row */}
            <div className="bg-[#0f0f0f] rounded-lg p-3 mb-4 flex items-center justify-between text-sm">
              <div>
                <span className="text-gray-500">Start:</span>{' '}
                <span className="text-white font-bold">{fmt(start)}</span>
              </div>
              <div>
                <span className="text-gray-500">End:</span>{' '}
                <span className="text-white font-bold">{fmt(end)}</span>
              </div>
              <div>
                <span className="text-gray-500">Selected:</span>{' '}
                <span className={`font-bold ${selectionDuration > maxDurationSec + 0.05 ? 'text-red-400' : 'text-[#4ade80]'}`}>
                  {selectionDuration.toFixed(1)}s
                </span>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="flex-1 py-2.5 rounded-xl bg-[#2a2a2a] text-white font-medium text-sm hover:bg-[#333] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => onConfirm(start, end)}
                disabled={selectionDuration > maxDurationSec + 0.05 || selectionDuration < 0.5}
                className="flex-1 py-2.5 rounded-xl bg-[#4ade80] text-black font-bold text-sm hover:bg-green-400 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Check className="w-4 h-4" />
                Trim & continue
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}