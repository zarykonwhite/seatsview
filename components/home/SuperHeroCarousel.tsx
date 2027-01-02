"use client";

import { useState, useEffect, useRef } from 'react';
import { Armchair, Star, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { formatCompactNumber, formatExactNumber } from '@/lib/formatNumber';

// ─── Helpers ─────────────────────────────────────────────────────────────────

const isVideo = (url: string) => /\.(mp4|webm|ogg|mov|m4v)$/i.test(url);

/** Format "Feb 12" from YYYY-MM-DD */
function formatChipDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

// ─── Component ───────────────────────────────────────────────────────────────

export default function SuperHeroCarousel({ events }: { events: any[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const touchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const autoScrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isInteracting, setIsInteracting] = useState(false);

  const [showMobileButtons, setShowMobileButtons] = useState(false);
  const mobileBtnTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Max 5 events (per the locked spec — the carousel only shows the top 5)
  const visibleEvents = events.slice(0, 5);
  const loopedEvents =
    visibleEvents.length > 0 ? [...visibleEvents, { ...visibleEvents[0], isClone: true }] : [];

  const startAutoScroll = () => {
    if (isInteracting) return;
    if (autoScrollTimeoutRef.current) clearTimeout(autoScrollTimeoutRef.current);

    autoScrollTimeoutRef.current = setTimeout(() => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;

        if (scrollLeft >= scrollWidth - clientWidth - 10) {
          scrollRef.current.scrollTo({ left: 0, behavior: 'instant' });
          setTimeout(() => {
            if (scrollRef.current) {
              scrollRef.current.scrollBy({ left: scrollRef.current.clientWidth, behavior: 'smooth' });
              startAutoScroll();
            }
          }, 50);
        } else {
          scrollRef.current.scrollBy({ left: clientWidth, behavior: 'smooth' });
          startAutoScroll();
        }
      }
    }, 6000);
  };

  useEffect(() => {
    startAutoScroll();
    return () => {
      if (autoScrollTimeoutRef.current) clearTimeout(autoScrollTimeoutRef.current);
      if (mobileBtnTimeoutRef.current) clearTimeout(mobileBtnTimeoutRef.current);
    };
  }, [isInteracting, visibleEvents.length]);

  const handleMouseEnter = () => {
    setIsInteracting(true);
    if (autoScrollTimeoutRef.current) clearTimeout(autoScrollTimeoutRef.current);
  };

  const handleMouseLeave = () => {
    setIsInteracting(false);
    startAutoScroll();
  };

  const handleTouchStart = () => {
    setIsInteracting(true);
    setShowMobileButtons(true);
    if (mobileBtnTimeoutRef.current) clearTimeout(mobileBtnTimeoutRef.current);
    if (touchTimeoutRef.current) clearTimeout(touchTimeoutRef.current);
    if (autoScrollTimeoutRef.current) clearTimeout(autoScrollTimeoutRef.current);
  };

  const handleTouchEnd = () => {
    if (touchTimeoutRef.current) clearTimeout(touchTimeoutRef.current);

    if (mobileBtnTimeoutRef.current) clearTimeout(mobileBtnTimeoutRef.current);
    mobileBtnTimeoutRef.current = setTimeout(() => setShowMobileButtons(false), 2000);

    touchTimeoutRef.current = setTimeout(() => {
      setIsInteracting(false);
      startAutoScroll();
    }, 5000);
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { clientWidth, scrollLeft, scrollWidth } = scrollRef.current;

      if (direction === 'right') {
        if (scrollLeft >= scrollWidth - clientWidth - 10) {
          scrollRef.current.scrollTo({ left: 0, behavior: 'instant' });
          setTimeout(() => {
            if (scrollRef.current) scrollRef.current.scrollBy({ left: clientWidth, behavior: 'smooth' });
          }, 50);
        } else {
          scrollRef.current.scrollBy({ left: clientWidth, behavior: 'smooth' });
        }
      } else {
        if (scrollLeft <= 10) {
          scrollRef.current.scrollTo({ left: scrollWidth - clientWidth, behavior: 'instant' });
          setTimeout(() => {
            if (scrollRef.current) scrollRef.current.scrollBy({ left: -clientWidth, behavior: 'smooth' });
          }, 50);
        } else {
          scrollRef.current.scrollBy({ left: -clientWidth, behavior: 'smooth' });
        }
      }
    }
  };

  if (visibleEvents.length === 0) {
    return null;
  }

  return (
    <div className="mb-8 relative group/carousel">
      {/* Heading + See More */}
      <div className="max-w-7xl mx-auto px-4 lg:px-0 mb-4 flex items-end justify-between">
        <h2 className="text-white font-bold text-xl uppercase tracking-wide">Live Events</h2>
        <Link
          href="/live-events"
          className="text-xs md:text-sm font-bold text-[#4ade80] hover:underline underline-offset-4"
        >
          See More
        </Link>
      </div>

      <div className="relative max-w-7xl mx-auto">
        {/* MOBILE BUTTONS */}
        <div className="md:hidden absolute top-0 left-0 w-full h-64 pointer-events-none z-30">
          <button
            onClick={(e) => { e.preventDefault(); scroll('left'); }}
            className={`
              absolute left-1 top-1/2 -translate-y-1/2 p-2 pointer-events-auto
              bg-black/50 backdrop-blur-md rounded-full text-white transition-opacity duration-300
              ${showMobileButtons ? 'opacity-100' : 'opacity-0'}
            `}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={(e) => { e.preventDefault(); scroll('right'); }}
            className={`
              absolute right-1 top-1/2 -translate-y-1/2 p-2 pointer-events-auto
              bg-black/50 backdrop-blur-md rounded-full text-white transition-opacity duration-300
              ${showMobileButtons ? 'opacity-100' : 'opacity-0'}
            `}
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        <div
          ref={scrollRef}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide gap-0 md:gap-6 md:px-4 lg:px-0"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {loopedEvents.map((event, index) => {
            const venueSlug = event.venueSlug || '#';
            const capacity = event.venueCapacity || 0;
            const rating = event.venueRating || 0;
            const reviewCount = event.venueReviewCount || 0;

            const heading = event.heading || event.eventName;
            const subtitle = event.subtitle || '';
            const hasOverlay = Boolean(heading || subtitle);
            const buttonLabel = event.buttonLabel || 'REVIEW NOW';

            const dates: { date: string; startTime: string; endTime: string; details: string }[] =
              Array.isArray(event.dates) ? event.dates : [];

            return (
              <div
                key={`${event.id}-${index}`}
                className="flex-none w-screen md:w-full snap-center flex flex-col"
              >
                {/* ─── MEDIA CARD ───────────────────────────────────────────── */}
                <div className="relative w-full h-64 md:h-[440px] md:rounded-2xl overflow-hidden bg-black border-b border-white/10 md:border md:border-white/10 group">
                  <Link href={`/venue/${venueSlug}`} className="block w-full h-full relative">
                    {isVideo(event.mediaUrl) ? (
                      <video
                        src={event.mediaUrl}
                        autoPlay
                        loop
                        muted
                        playsInline
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <Image
                        src={event.mediaUrl}
                        alt={heading || 'Event Media'}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                        sizes="(max-width: 768px) 100vw, 100vw"
                      />
                    )}

                    {/* LIVE NOW pill */}
                    {event.liveNow && (
                      <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-[#4ade80] text-black text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full z-10">
                        <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
                        Live Now
                      </div>
                    )}

                    {/* Overlay — heading + subtitle + button */}
                    {hasOverlay && (
                      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent p-4 md:p-8 flex flex-col justify-end pointer-events-none">
                        <div className="flex flex-wrap items-end justify-between gap-3 pointer-events-auto">
                          <div className="min-w-0">
                            {heading && (
                              <h3 className="text-white font-black text-2xl md:text-5xl italic tracking-tight drop-shadow-xl leading-tight">
                                {heading}
                              </h3>
                            )}
                            {subtitle && (
                              <p className="text-gray-200 text-xs md:text-base font-medium mt-1 max-w-lg drop-shadow-md">
                                {subtitle}
                              </p>
                            )}
                          </div>
                          <Link
                            href={`/venue/${venueSlug}`}
                            className="flex-shrink-0 bg-white text-black text-xs md:text-sm font-bold px-4 py-2 md:px-5 md:py-2.5 rounded-full hover:bg-[#4ade80] transition-colors whitespace-nowrap"
                          >
                            {buttonLabel}
                          </Link>
                        </div>
                      </div>
                    )}

                    {/* No overlay — still show button */}
                    {!hasOverlay && (
                      <div className="absolute inset-0 p-4 md:p-8 flex flex-col justify-end pointer-events-none">
                        <div className="flex justify-end pointer-events-auto">
                          <Link
                            href={`/venue/${venueSlug}`}
                            className="bg-white text-black text-xs md:text-sm font-bold px-4 py-2 md:px-5 md:py-2.5 rounded-full hover:bg-[#4ade80] transition-colors whitespace-nowrap"
                          >
                            {buttonLabel}
                          </Link>
                        </div>
                      </div>
                    )}
                  </Link>
                </div>

                {/* ─── INFO ROW (below the media, per mockup) ──────────────── */}
                <div className="px-4 md:px-0 pt-4">
                  <Link
                    href={`/venue/${venueSlug}`}
                    className="block hover:opacity-90 transition-opacity"
                  >
                    <h4 className="text-white font-bold text-lg md:text-xl leading-tight">
                      {event.eventName}
                    </h4>
                    <p className="text-gray-400 text-xs md:text-sm mt-1 flex items-center gap-1">
                      <MapPin className="w-3 h-3 flex-shrink-0" />
                      <span className="truncate">
                        {event.venueName || 'Venue TBD'}
                        {event.venueLocation ? ` • ${event.venueLocation}` : ''}
                      </span>
                    </p>
                  </Link>

                  {/* Date chips + Details link */}
                  <div className="flex items-center justify-between gap-2 mt-2">
                    <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                      {dates.length > 0 ? (
                        dates.slice(0, 3).map((d, i) => (
                          <span
                            key={`${d.date}-${i}`}
                            className="inline-flex items-center gap-1 bg-[#4ade80]/10 border border-[#4ade80]/25 text-[#4ade80] text-[10px] md:text-[11px] font-bold px-2 py-0.5 rounded-full whitespace-nowrap"
                          >
                            <span className="w-1 h-1 rounded-full bg-[#4ade80]" />
                            {formatChipDate(d.date)}
                          </span>
                        ))
                      ) : (
                        <span className="text-gray-600 text-[10px]">Dates TBA</span>
                      )}
                      {dates.length > 3 && (
                        <span className="text-gray-500 text-[10px]">+{dates.length - 3}</span>
                      )}
                    </div>

                    <Link
                      href={`/venue/${venueSlug}`}
                      className="text-[#4ade80] text-[11px] md:text-xs font-bold hover:underline underline-offset-2 whitespace-nowrap flex items-center gap-0.5"
                    >
                      &gt;&gt;&gt; Details
                    </Link>
                  </div>

                  {/* Capacity + rating row */}
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
                    <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-lg">
                      <Armchair className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-white text-[11px] md:text-xs font-bold">
                        ~{formatExactNumber(capacity)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3.5 h-3.5 ${
                              i < Math.floor(rating)
                                ? 'text-[#4ade80] fill-[#4ade80]'
                                : 'text-gray-600'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-gray-500 text-[11px]">
                        ({formatCompactNumber(reviewCount)})
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* DESKTOP BUTTONS */}
        <button
          onClick={() => scroll('left')}
          className="hidden md:block absolute top-1/2 -translate-y-1/2 z-20 p-3 bg-black/50 backdrop-blur-md rounded-full text-white hover:bg-black/80 transition-all left-2 opacity-0 group-hover/carousel:opacity-100"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={() => scroll('right')}
          className="hidden md:block absolute top-1/2 -translate-y-1/2 z-20 p-3 bg-black/50 backdrop-blur-md rounded-full text-white hover:bg-black/80 transition-all right-2 opacity-0 group-hover/carousel:opacity-100"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}