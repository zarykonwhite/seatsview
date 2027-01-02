"use client";

import { useEffect, useRef, useState } from "react";
import { X, Loader2 } from "lucide-react";

interface PanoViewerProps {
  isOpen: boolean;
  imageUrl: string | null;
  onClose: () => void;
}

export default function PanoViewer({ isOpen, imageUrl, onClose }: PanoViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !imageUrl) return;

    let cancelled = false;

    async function init() {
      setIsLoading(true);
      setError(null);

      try {
        // EquirectangularAdapter ships inside @photo-sphere-viewer/core
        const { Viewer, EquirectangularAdapter } = await import("@photo-sphere-viewer/core");
        await import("@photo-sphere-viewer/core/index.css");

        if (cancelled || !containerRef.current) return;

        if (viewerRef.current) {
          viewerRef.current.destroy();
          viewerRef.current = null;
        }

        const viewer = new Viewer({
          container: containerRef.current,
          adapter: [EquirectangularAdapter, { resolution: 64 }],
          panorama: imageUrl,
          defaultYaw: 0,
          defaultPitch: 0,
          defaultZoomLvl: 40,
          navbar: ["zoomOut", "zoomIn", "fullscreen", "caption"],
          caption: "360° panoramic view — drag to look around",
          touchmoveTwoFingers: true,
          mousewheelCtrlKey: false,
        });

        viewerRef.current = viewer;
      } catch (err: any) {
        console.error("[PanoViewer] init failed:", err);
        setError("Could not load the 360° viewer. The panorama may be unavailable.");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    init();

    return () => {
      cancelled = true;
      if (viewerRef.current) {
        try {
          viewerRef.current.destroy();
        } catch {}
        viewerRef.current = null;
      }
    };
  }, [isOpen, imageUrl]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  if (!isOpen || !imageUrl) return null;

  return (
    <div
      className="fixed inset-0 z-[999] bg-black flex items-center justify-center"
      onClick={onClose}
    >
      <button
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }}
        className="absolute top-4 right-4 z-[1000] p-3 bg-black/60 backdrop-blur-md rounded-full text-white hover:bg-black/80 transition-colors"
        aria-label="Close 360° view"
      >
        <X className="w-6 h-6" />
      </button>

      <div
        ref={containerRef}
        className="w-full h-full"
        onClick={(e) => e.stopPropagation()}
      />

      {isLoading && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 pointer-events-none">
          <Loader2 className="w-8 h-8 text-[#4ade80] animate-spin mb-3" />
          <p className="text-gray-400 text-sm">Loading 360° view…</p>
        </div>
      )}

      {error && !isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/90">
          <p className="text-red-400 text-sm max-w-xs text-center px-4">{error}</p>
        </div>
      )}
    </div>
  );
}