"use client";

import { useRef, useState, useEffect } from "react";
import { Share2, Loader2 } from "lucide-react";

export interface ShareCardData {
  reviewId: string;
  username: string;
  eventName: string;
  venueName: string;
  venueSlug?: string | null;
  block: string;
  row: string;
  seat: string;
  rating: number;
  reviewText?: string;
  mediaUrl?: string | null;
  isVideo?: boolean;
  date?: string | null;
}

interface ShareCardProps {
  data: ShareCardData;
  /** The trigger element — renders the Share icon button by default */
  trigger?: "icon" | "button";
}

function formatShareDate(date?: string | null): string {
  if (!date) return "";
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return "";
    return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
}

export default function ShareCard({ data, trigger = "icon" }: ShareCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const handleShare = async () => {
    if (!cardRef.current) return;
    setIsExporting(true);
    try {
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
        const file = new File([blob], `seatsview-${data.reviewId}.png`, { type: "image/png" });

        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          try {
            await navigator.share({
              files: [file],
              title: "SeatsView",
              text: `My seat at ${data.venueName} — ${data.block} · ${data.row} · ${data.seat}`,
            });
            setIsExporting(false);
            return;
          } catch {
            // fall through to download
          }
        }

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `seatsview-${data.reviewId}.png`;
        a.click();
        URL.revokeObjectURL(url);
        setToast("Saved to your device");
        setIsExporting(false);
      }, "image/png");
    } catch (err) {
      console.error("[ShareCard] export failed:", err);
      setToast("Could not create the share image");
      setIsExporting(false);
    }
  };

  const previewUrl =
    data.mediaUrl && !data.isVideo ? data.mediaUrl : null;

  const buttonNode =
    trigger === "button" ? (
      <button
        onClick={handleShare}
        disabled={isExporting}
        className="flex items-center gap-1.5 bg-[#4ade80] text-black text-xs font-bold px-3 py-1.5 rounded-lg hover:bg-green-400 disabled:opacity-50 transition-colors"
      >
        {isExporting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Share2 className="w-3.5 h-3.5" />}
        {isExporting ? "Preparing…" : "Share"}
      </button>
    ) : (
      <button
        onClick={handleShare}
        disabled={isExporting}
        className="hover:text-white transition-colors"
        aria-label="Share this review"
      >
        {isExporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Share2 className="w-4 h-4" />}
      </button>
    );

  return (
    <>
      {buttonNode}

      {/* Off-screen render of the card — captured by html2canvas only */}
      <div className="fixed -left-[9999px] top-0 pointer-events-none opacity-0">
        <div
          ref={cardRef}
          className="relative w-[360px] bg-[#0a0a0a] rounded-2xl overflow-hidden border border-white/10"
          style={{
            backgroundImage:
              "radial-gradient(circle at 0% 100%, rgba(74,222,128,0.16), transparent 55%), radial-gradient(circle at 100% 0%, rgba(74,222,128,0.10), transparent 45%)",
          }}
        >
          {/* Media */}
          <div className="relative w-full h-52 bg-black overflow-hidden">
            {previewUrl ? (
              <img src={previewUrl} alt="Seat View" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-600 text-xs">
                SeatsView
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-transparent to-transparent" />
            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
              <span className="text-white font-bold text-sm truncate">{data.eventName}</span>
              <span className="text-[#4ade80] font-black italic text-lg leading-none">
                SeatsView
              </span>
            </div>
          </div>

          {/* Body */}
          <div className="p-4">
            {/* Rating */}
            <div className="flex items-center gap-1 mb-2">
              {[1, 2, 3, 4, 5].map((n) => (
                <span
                  key={n}
                  className={`text-base leading-none ${n <= data.rating ? "text-[#4ade80]" : "text-gray-700"}`}
                >
                  ★
                </span>
              ))}
            </div>

            {/* Seat */}
            <p className="text-white font-bold text-base">
              {data.block} · {data.row} · {data.seat}
            </p>
            <p className="text-gray-400 text-xs mt-0.5">{data.venueName}</p>

            {/* Review snippet */}
            {data.reviewText && (
              <p className="text-gray-300 text-xs mt-2 line-clamp-2">
                "{data.reviewText}"
              </p>
            )}

            {/* Footer */}
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between">
              <span className="text-gray-400 text-xs font-medium">
                @{data.username}
              </span>
              <span className="text-gray-600 text-[10px]">
                {formatShareDate(data.date) || "seatsview.com"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-[#1a1a1a] border border-white/10 text-white text-xs font-medium px-4 py-2 rounded-full shadow-2xl z-[700]">
          {toast}
        </div>
      )}
    </>
  );
}