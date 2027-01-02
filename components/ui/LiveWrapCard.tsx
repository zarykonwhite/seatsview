"use client";

import { useRef, useState, useEffect } from "react";
import { Download, Share2, Check, Loader2 } from "lucide-react";

export interface LiveWrapData {
  _id: string;
  username: string;
  eventName: string;
  venueName: string;
  venueSlug: string;
  eventDate: string;
  streak: number;
  level: number;
  levelProgress: number;
  nationalRank: number;
  // Optional — populated by the page from the linked review
  videoUrl?: string | null;
  posterUrl?: string | null;
  block?: string | null;
  row?: string | null;
  seat?: string | null;
  venueLogoUrl?: string | null;
  eventLogoUrl?: string | null;
}

interface LiveWrapCardProps {
  wrap: LiveWrapData;
  /** compact = small thumbnail grid card; full = story-size (9:16) */
  variant?: "full" | "compact";
}

function formatSeatDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

function ordinal(n: number): string {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}

export default function LiveWrapCard({ wrap, variant = "full" }: LiveWrapCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [showToast, setShowToast] = useState<string | null>(null);

  const isFull = variant === "full";

  // Auto-hide the toast
  useEffect(() => {
    if (!showToast) return;
    const t = setTimeout(() => setShowToast(null), 2500);
    return () => clearTimeout(t);
  }, [showToast]);

  // ─── Export the card as a PNG for sharing ─────────────────────────────────
  const handleShare = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    try {
      // html2canvas loaded on demand
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(cardRef.current, {
        backgroundColor: "#0a0a0a",
        scale: 2,
        useCORS: true,
        allowTaint: false,
      });

      canvas.toBlob(async (blob) => {
        if (!blob) {
          setIsExporting(false);
          return;
        }
        const file = new File([blob], `seatsview-live-wrap-${wrap._id}.png`, { type: "image/png" });

        // Try the native share API (works on mobile → WhatsApp / Instagram / etc.)
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: "My SeatsView Live Wrap",
              text: `I earned a Live Wrap at ${wrap.eventName} — ${wrap.venueName}!`,
            });
            setIsExporting(false);
            return;
          } catch {
            // user cancelled or share failed — fall through to download
          }
        }

        // Fallback — download the image
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `live-wrap-${wrap._id}.png`;
        a.click();
        URL.revokeObjectURL(url);
        setShowToast("Saved to your device");
        setIsExporting(false);
      }, "image/png");
    } catch (err) {
      console.error("[LiveWrapCard] export failed:", err);
      setShowToast("Could not create the share image");
      setIsExporting(false);
    }
  };

  const shareButton = (
    <button
      onClick={handleShare}
      disabled={isExporting}
      className="flex items-center gap-1.5 bg-[#4ade80] text-black text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-green-400 disabled:opacity-50 transition-colors"
    >
      {isExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Share2 className="w-3.5 h-3.5" />}
      {isExporting ? "Preparing…" : "Share"}
    </button>
  );

  // ─── FULL VARIANT — the story-size card (9:16) ─────────────────────────────
  if (isFull) {
    return (
      <div className="relative">
        <div
          ref={cardRef}
          className="relative w-full aspect-[9/16] bg-[#0a0a0a] overflow-hidden rounded-2xl border border-white/10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 0% 100%, rgba(74,222,128,0.18), transparent 55%), radial-gradient(circle at 100% 0%, rgba(74,222,128,0.12), transparent 45%)",
          }}
        >
          {/* TOP — media */}
          <div className="relative w-full h-[34%] bg-black overflow-hidden">
            {wrap.videoUrl ? (
              <video
                src={wrap.videoUrl}
                poster={wrap.posterUrl || undefined}
                muted
                playsInline
                autoPlay
                loop
                className="w-full h-full object-cover"
              />
            ) : wrap.posterUrl ? (
              <img src={wrap.posterUrl} alt="Live Wrap" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#141414] to-[#0a0a0a]" />
            )}
            {/* Diagonal white slash */}
            <div className="absolute -bottom-6 left-0 right-0 h-12 bg-[#0a0a0a] rotate-[-4deg] origin-left" />
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/90" />
          </div>

          {/* VERIFIED pill */}
          <div className="absolute top-[33%] left-4 z-10 flex items-center gap-1.5 bg-[#0a0a0a] border border-[#4ade80] rounded-full pl-1.5 pr-3 py-1">
            <div className="w-5 h-5 rounded-full bg-[#4ade80] flex items-center justify-center">
              <Check className="w-3 h-3 text-black stroke-[3]" />
            </div>
            <span className="text-white text-[10px] font-bold uppercase tracking-widest">
              SeatsView Verified
            </span>
          </div>

          {/* STREAK + HANDLE + RANK/LEVEL + SEAT + VENUE — the body */}
          <div className="relative h-[66%] px-5 pt-8 pb-16 flex flex-col justify-between">
            <div>
              {/* Streak — big script */}
              <div className="flex items-start gap-2 leading-none">
                <span
                  className="text-white font-black italic leading-none"
                  style={{ fontSize: "clamp(2.2rem, 9vw, 4rem)", fontFamily: "Georgia, serif" }}
                >
                  {wrap.streak}
                </span>
                <div className="flex flex-col">
                  <span className="text-white text-xs font-bold mt-1">{ordinal(wrap.streak).replace(String(wrap.streak), "").toUpperCase()}</span>
                  <span
                    className="text-white font-black italic leading-none"
                    style={{ fontSize: "clamp(1.1rem, 4vw, 1.8rem)", fontFamily: "Georgia, serif" }}
                  >
                    Live Event
                  </span>
                  <span
                    className="text-white font-black italic leading-none ml-6"
                    style={{ fontSize: "clamp(1.1rem, 4vw, 1.8rem)", fontFamily: "Georgia, serif" }}
                  >
                    streak
                  </span>
                </div>
              </div>

              {/* Attended by pill */}
              <div className="mt-3 inline-flex items-center gap-1.5 border border-white/25 rounded-full px-3 py-1">
                <div className="w-3.5 h-3.5 rounded-full bg-white/80 flex items-center justify-center">
                  <span className="text-[6px] text-black">●</span>
                </div>
                <span className="text-white text-[10px] font-bold uppercase tracking-wider">
                  Attended by @{wrap.username}
                </span>
              </div>

              {/* Rank + Level */}
              <div className="mt-5 flex items-center justify-between gap-4">
                <div className="flex-1">
                  <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest">
                    National Rank
                  </p>
                  <p
                    className="text-white font-black leading-none mt-1"
                    style={{ fontSize: "clamp(2rem, 7vw, 3rem)" }}
                  >
                    #{wrap.nationalRank || "—"}
                  </p>
                  <div className="h-[3px] w-24 mt-1 rounded-full bg-gradient-to-r from-[#4ade80] to-transparent" />
                </div>
                <div className="w-px h-14 bg-white/15" />
                <div className="flex-1">
                  <p className="text-white/60 text-[10px] font-bold uppercase tracking-widest">
                    Level
                  </p>
                  <p
                    className="text-white font-black leading-none mt-1"
                    style={{ fontSize: "clamp(2rem, 7vw, 3rem)" }}
                  >
                    {wrap.level}
                  </p>
                  <div className="h-[3px] w-24 mt-1 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-[#4ade80] rounded-full"
                      style={{ width: `${Math.max(6, wrap.levelProgress)}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Seat details — script */}
              <p
                className="mt-5 text-white text-lg md:text-xl"
                style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }}
              >
                Block : {wrap.block || "—"}   Row : {wrap.row || "—"}   Seat : {wrap.seat || "—"}
              </p>

              {/* Venue + date */}
              <p
                className="mt-1 text-white/85 text-base md:text-lg"
                style={{ fontFamily: "Georgia, serif", fontStyle: "italic" }}
              >
                {wrap.venueName} — {formatSeatDate(wrap.eventDate)}
              </p>
            </div>

            {/* VERTICAL EVENT NAME (right edge) */}
            <div className="absolute right-2 top-[10%] bottom-[22%] flex items-center">
              <span
                className="text-white/50 text-[10px] md:text-xs font-bold uppercase tracking-[0.35em] whitespace-nowrap"
                style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}
              >
                {wrap.eventName}
              </span>
            </div>
          </div>

          {/* FOOTER — 3 logos */}
          <div className="absolute bottom-0 left-0 right-0 border-t border-white/10 bg-black/60 backdrop-blur-sm px-4 py-3 flex items-center justify-around">
            <div className="flex items-center justify-center min-w-0 max-w-[30%]">
              {wrap.venueLogoUrl ? (
                <img src={wrap.venueLogoUrl} alt={wrap.venueName} className="h-7 md:h-8 w-auto object-contain" />
              ) : (
                <span className="text-white/60 text-[10px] font-bold truncate">{wrap.venueName}</span>
              )}
            </div>
            <div className="w-px h-6 bg-white/15" />
            <div className="flex items-center justify-center min-w-0 max-w-[30%]">
              {wrap.eventLogoUrl ? (
                <img src={wrap.eventLogoUrl} alt={wrap.eventName} className="h-7 md:h-8 w-auto object-contain" />
              ) : (
                <span className="text-white/60 text-[10px] font-bold truncate">{wrap.eventName}</span>
              )}
            </div>
            <div className="w-px h-6 bg-white/15" />
            <div className="flex items-center justify-center">
              <span className="text-[#4ade80] font-black italic text-sm md:text-base tracking-tight">
                SeatsView
              </span>
            </div>
          </div>
        </div>

        {/* Actions (outside the card so they don't appear in the export) */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-gray-500 text-xs">
            {wrap.eventName} · {formatSeatDate(wrap.eventDate)}
          </span>
          {shareButton}
        </div>

        {/* Toast */}
        {showToast && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-[#1a1a1a] border border-white/10 text-white text-xs font-medium px-4 py-2 rounded-full shadow-2xl z-[700]">
            {showToast}
          </div>
        )}
      </div>
    );
  }

  // ─── COMPACT VARIANT — small grid thumbnail ────────────────────────────────
  return (
    <div className="relative group">
      <div className="relative w-full aspect-[9/16] bg-[#0a0a0a] rounded-xl overflow-hidden border border-white/10">
        {wrap.videoUrl ? (
          <video src={wrap.videoUrl} poster={wrap.posterUrl || undefined} muted playsInline autoPlay loop className="w-full h-full object-cover" />
        ) : wrap.posterUrl ? (
          <img src={wrap.posterUrl} alt="Live Wrap" className="w-full h-full object-cover" />
        ) : null}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent" />
        <div className="absolute bottom-2 left-2 right-2">
          <p className="text-white text-[10px] font-bold truncate">{wrap.eventName}</p>
          <p className="text-[#4ade80] text-[9px] font-bold">#{wrap.nationalRank || "—"} · Lvl {wrap.level}</p>
        </div>
      </div>
    </div>
  );
}