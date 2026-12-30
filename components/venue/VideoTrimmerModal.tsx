"use client";

import { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Scissors, X, Play, Pause, Check, GripVertical } from 'lucide-react';

interface VideoTrimmerModalProps {
  isOpen: boolean;
  file: File | null;
  durationSec: number;
  maxDurationSec?: number;
  onConfirm: (startSec: number, endSec: number) => void;
  onCancel: () => void;
}

type DragKind = 'start' | 'end' | 'window' | 'playhead';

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

  // Drag state — pointer events, works for mouse + touch, no lag.
  const dragRef = useRef<{
    kind: DragKind;
    pointerId: number;
    startTime: number; // initial start when drag began
    endTime: number;   // initial end when drag began
    pointerStartSec: number; // time at pointerdown (for window drag offset)
  } | null>(null);

  // ─── Preview URL ────────────────────────────────────────────────────────
  useEffect(() => {
    if (!isOpen || !file) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [isOpen, file]);

  // ─── Reset range on open ────────────────────────────────────────────────
  useEffect(() => {
    if (isOpen && durationSec > 0) {
      setStart(0);
      setEnd(Math.min(maxDurationSec, durationSec));
      setCurrentTime(0);
      setIsPlaying(false);
    }
  }, [isOpen, durationSec, maxDurationSec]);

  // ─── Playhead animation ─────────────────────────────────────────────────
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
    if (isPlaying) rafRef.current = requestAnimationFrame(tick);
  }, [end, start, isPlaying]);

  useEffect(() => {
    if (isPlaying) rafRef.current = requestAnimationFrame(tick);
    else if (rafRef.current) cancelAnimationFrame(rafRef.current);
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
      if (v.currentTime < start || v.currentTime >= end) v.currentTime = start;
      v.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  // ─── X → seconds ────────────────────────────────────────────────────────
  const xToTime = useCallback(
    (clientX: number): number => {
      const el = timelineRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      const pct = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      return pct * durationSec;
    },
    [durationSec]
  );

  // ─── Pointer down (attaches to handles + window) ─────────────────────────
  const onPointerDown =
    (kind: DragKind) => (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();

      // Capture pointer on the timeline so events keep coming even if finger
      // drifts off the handle.
      timelineRef.current?.setPointerCapture?.(e.pointerId);

      dragRef.current = {
        kind,
        pointerId: e.pointerId,
        startTime: start,
        endTime: end,
        pointerStartSec: xToTime(e.clientX),
      };

      if (kind === 'playhead') {
        const v = videoRef.current;
        const t = Math.max(start, Math.min(end, xToTime(e.clientX)));
        if (v) v.currentTime = t;
        setCurrentTime(t);
      }
    };

  // ─── Pointer move (global on the timeline) ───────────────────────────────
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    e.preventDefault();

    const t = xToTime(e.clientX);

    if (d.kind === 'start') {
      // Move start; end stays, but if window > maxDurationSec, pull end down.
      let newStart = Math.max(0, Math.min(t, d.endTime - 0.5));
      if (d.endTime - newStart > maxDurationSec) {
        newStart = Math.max(0, d.endTime - maxDurationSec);
      }
      setStart(newStart);
      const v = videoRef.current;
      if (v) v.currentTime = newStart;
      setCurrentTime(newStart);
    } else if (d.kind === 'end') {
      // Move end; keep at least 0.5s wide, no more than maxDurationSec.
      let newEnd = Math.max(d.startTime + 0.5, Math.min(t, durationSec));
      if (newEnd - d.startTime > maxDurationSec) {
        newEnd = d.startTime + maxDurationSec;
      }
      setEnd(newEnd);
      const v = videoRef.current;
      if (v) v.currentTime = newEnd;
      setCurrentTime(newEnd);
    } else if (d.kind === 'window') {
      // Slide whole window by the delta from pointer start.
      const winLen = d.endTime - d.startTime;
      let newStart = d.startTime + (t - d.pointerStartSec);
      newStart = Math.max(0, Math.min(newStart, durationSec - winLen));
      const newEnd = newStart + winLen;
      setStart(newStart);
      setEnd(newEnd);
      const v = videoRef.current;
      if (v) v.currentTime = newStart;
      setCurrentTime(newStart);
    } else if (d.kind === 'playhead') {
      const v = videoRef.current;
      const ct = Math.max(start, Math.min(end, t));
      if (v) v.currentTime = ct;
      setCurrentTime(ct);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (d && d.pointerId === e.pointerId) {
      timelineRef.current?.releasePointerCapture?.(e.pointerId);
      dragRef.current = null;
    }
  };

  // ─── Escape closes ───────────────────────────────────────────────────────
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
  const windowWidthPct = endPct - startPct;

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
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[95%] max-w-lg bg-[#141414] border border-white/10 rounded-2xl p-5 z-[501] shadow-2xl select-none"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Scissors className="w-5 h-5 text-[#4ade80]" />
                <h3 className="text-white font-bold text-lg">Trim your video</h3>
              </div>
              <button
                onClick={onCancel}
                className="p-1.5 text-gray-400 hover:text-white"
                aria-label="Close"
              >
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
                onPointerMove={onPointerMove}
                onPointerUp={onPointerUp}
                onPointerCancel={onPointerUp}
                className="relative h-14 bg-[#0f0f0f] rounded-lg border border-white/10 touch-none select-none overflow-visible"
              >
                {/* Track background */}
                <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-2 bg-white/5 rounded-full" />

                {/* Selection window — draggable middle (GripVertical icon) */}
                <div
                  onPointerDown={onPointerDown('window')}
                  className="absolute top-0 bottom-0 bg-[#4ade80]/25 border-y border-[#4ade80] cursor-grab active:cursor-grabbing touch-none flex items-center justify-center"
                  style={{ left: `${startPct}%`, width: `${windowWidthPct}%` }}
                >
                  <GripVertical className="w-4 h-4 text-[#4ade80] opacity-70 pointer-events-none" />
                </div>

                {/* Left handle — 28px invisible tap zone (w-7) around 2px visible bar */}
                <div
                  onPointerDown={onPointerDown('start')}
                  className="absolute top-0 bottom-0 w-7 -ml-3.5 z-20 cursor-ew-resize touch-none flex items-center justify-center"
                  style={{ left: `${startPct}%` }}
                >
                  <div className="w-2 h-full bg-[#4ade80] rounded-l" />
                </div>

                {/* Right handle */}
                <div
                  onPointerDown={onPointerDown('end')}
                  className="absolute top-0 bottom-0 w-7 -ml-3.5 z-20 cursor-ew-resize touch-none flex items-center justify-center"
                  style={{ left: `${endPct}%` }}
                >
                  <div className="w-2 h-full bg-[#4ade80] rounded-r" />
                </div>

                {/* Playhead — click anywhere on bar to jump + drag to scrub */}
                <div
                  onPointerDown={onPointerDown('playhead')}
                  className="absolute top-0 bottom-0 w-0.5 bg-white shadow z-10 cursor-ew-resize touch-none"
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
                <span
                  className={`font-bold ${
                    selectionDuration > maxDurationSec + 0.05
                      ? 'text-red-400'
                      : 'text-[#4ade80]'
                  }`}
                >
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
                Trim &amp; continue
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}