"use client";

import { useState, useEffect } from "react";
import { ChevronDown, Clock, MapPin, Calendar } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

export interface LiveEventDateInfo {
  date: string;      // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  details: string;
}

export interface LiveEventInfo {
  id: string;
  eventName: string;
  venueName: string;
  venueSlug: string | null;
  timezone: string;
  dates: LiveEventDateInfo[];
  liveNow?: boolean;
  claimable?: boolean;
  currentDate?: LiveEventDateInfo | null;
}

interface LiveEventDetailsProps {
  event: LiveEventInfo;
  /** "panel" = desktop right-side dark card. "inline" = compact card used on mobile/live-events page. */
  variant?: "panel" | "inline";
  /** Default open state (inline variant is collapsible) */
  defaultOpen?: boolean;
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

/**
 * Convert a date (YYYY-MM-DD) + time (HH:mm) in a timezone to UTC ms.
 * Mirrors the server helper — safe to run client-side for live status.
 */
function zonedTimeToUtc(date: string, time: string, timeZone: string): number {
  try {
    const [y, m, d] = date.split("-").map(Number);
    const [hh, mm] = time.split(":").map(Number);
    const guess = Date.UTC(y, m - 1, d, hh, mm, 0, 0);

    const fmt = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const parts = fmt.formatToParts(new Date(guess));
    const get = (t: string) => parts.find((p) => p.type === t)?.value || "0";

    const zonedGuess = Date.UTC(
      Number(get("year")),
      Number(get("month")) - 1,
      Number(get("day")),
      Number(get("hour")) % 24,
      Number(get("minute")),
      0,
      0
    );
    return guess + (guess - zonedGuess);
  } catch {
    return NaN;
  }
}

/** Format "Feb 14" from YYYY-MM-DD */
function formatShortDate(date: string): string {
  const [y, m, d] = date.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
}

/** Format "10:00 am" from HH:mm */
function formatTime12h(time: string): string {
  const [h, m] = time.split(":").map(Number);
  const ampm = h >= 12 ? "pm" : "am";
  const hh = h % 12 || 12;
  return `${hh}:${m.toString().padStart(2, "0")} ${ampm}`;
}

/** Human-friendly short timezone label (e.g. GMT+5:30 → IST-ish not guaranteed). */
function tzLabel(tz: string): string {
  try {
    // e.g. "GMT+5:30" — Intl returns "GMT+05:30"
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      timeZoneName: "short",
    }).formatToParts(new Date());
    return parts.find((p) => p.type === "timeZoneName")?.value || tz;
  } catch {
    return tz;
  }
}

// ─── Date Row ────────────────────────────────────────────────────────────────

function DateRow({
  date,
  timezone,
  isLiveNow,
}: {
  date: LiveEventDateInfo;
  timezone: string;
  isLiveNow: boolean;
}) {
  return (
    <div className="flex gap-3">
      {/* Green vertical bar */}
      <div className="w-[3px] rounded-full bg-[#4ade80] flex-shrink-0" />

      <div className="flex-1 min-w-0">
        {/* Date + time window + LIVE NOW */}
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-[#4ade80] font-bold text-xs md:text-sm">
            {formatShortDate(date.date)}
          </span>
          <span className="text-gray-500 text-[11px] md:text-xs">
            ({formatTime12h(date.startTime)} – {formatTime12h(date.endTime)} {tzLabel(timezone)})
          </span>
          {isLiveNow && (
            <span className="ml-auto text-[10px] font-bold uppercase tracking-wider text-[#4ade80] bg-[#4ade80]/10 border border-[#4ade80]/30 rounded-full px-2 py-0.5 animate-pulse">
              Live Now
            </span>
          )}
        </div>

        {/* Per-date details */}
        {date.details && (
          <p className="text-gray-300 text-xs md:text-[13px] mt-1 leading-relaxed">
            {date.details}
          </p>
        )}
      </div>
    </div>
  );
}

// ─── Main component ──────────────────────────────────────────────────────────

export default function LiveEventDetails({
  event,
  variant = "panel",
  defaultOpen = false,
}: LiveEventDetailsProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [now, setNow] = useState(Date.now());

  // Tick every 30s so LIVE NOW badge stays accurate
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);

  const dates = event.dates || [];
  const isLiveNow = (d: LiveEventDateInfo) => {
    const startMs = zonedTimeToUtc(d.date, d.startTime, event.timezone);
    const endMs = zonedTimeToUtc(d.date, d.endTime, event.timezone);
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) return false;
    return now >= startMs && now <= endMs;
  };

  // ─── INLINE VARIANT (mobile / live-events page — collapsible) ──────────────
  if (variant === "inline") {
    return (
      <div className="rounded-xl border border-white/10 bg-[#0f0f0f] overflow-hidden">
        <button
          type="button"
          onClick={() => setIsOpen((v) => !v)}
          className="w-full flex items-center justify-between px-4 py-3 hover:bg-white/5 transition-colors"
        >
          <span className="text-[#4ade80] font-bold text-xs uppercase tracking-wider">
            Details
          </span>
          <ChevronDown
            className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
          />
        </button>

        {isOpen && (
          <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-3">
            {dates.length === 0 ? (
              <p className="text-gray-500 text-xs">No dates announced yet.</p>
            ) : (
              dates.map((d, i) => (
                <DateRow
                  key={`${d.date}-${i}`}
                  date={d}
                  timezone={event.timezone}
                  isLiveNow={isLiveNow(d)}
                />
              ))
            )}
          </div>
        )}
      </div>
    );
  }

  // ─── PANEL VARIANT (desktop right-side card) ───────────────────────────────
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0f0f0f] p-5">
      <h3 className="text-[#4ade80] font-bold text-sm uppercase tracking-wider mb-4 flex items-center gap-2">
        <Calendar className="w-4 h-4" />
        Details
      </h3>

      {dates.length === 0 ? (
        <p className="text-gray-500 text-sm">No dates announced yet.</p>
      ) : (
        <div className="space-y-4">
          {dates.map((d, i) => (
            <DateRow
              key={`${d.date}-${i}`}
              date={d}
              timezone={event.timezone}
              isLiveNow={isLiveNow(d)}
            />
          ))}
        </div>
      )}

      {/* Small claim-window note */}
      <div className="mt-5 pt-4 border-t border-white/5 flex items-start gap-2">
        <Clock className="w-3.5 h-3.5 text-gray-500 flex-shrink-0 mt-0.5" />
        <p className="text-[11px] text-gray-500 leading-relaxed">
          Earn a <span className="text-[#4ade80] font-bold">Live Wrap</span> by posting a review
          from the venue during an event — available from 1 hour before start to 1 hour after end.
        </p>
      </div>
    </div>
  );
}