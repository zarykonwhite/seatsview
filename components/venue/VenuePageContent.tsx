"use client";

import { useState, useEffect, useRef } from 'react';
import { BadgeCheck, Search, Star, Armchair, ChevronLeft, ChevronRight, Image as ImageIcon, X, Plus } from 'lucide-react';
import Link from 'next/link';
import { useInView } from 'framer-motion';
import StatBadge from '@/components/ui/StatBadge';
import LiveEventDetails from '@/components/venue/LiveEventDetails';

const isVideoUrl = (url: string) => /\.(mp4|webm|ogg|mov|m4v)$/i.test(url);

const getReviewMedia = (review: any): string[] => {
  let urls: string[] = [];
  if (Array.isArray(review.mediaUrls) && review.mediaUrls.length > 0) {
    urls = review.mediaUrls;
  } else if (review.mediaUrl && review.mediaUrl.trim() !== '') {
    urls = [review.mediaUrl];
  }
  return urls.filter(url => url && url.trim() !== '');
};

function formatChipDate(date: string): string {
  const [y, m, d] = date.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}

function MediaThumbnail({ media }: { media: string[] }) {
  const [index, setIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const isInView = useInView(containerRef, { amount: 0.5 });

  useEffect(() => {
    if (media.length <= 1) return;
    const timer = setInterval(() => { setIndex((prev) => (prev + 1) % media.length); }, 3000);
    return () => clearInterval(timer);
  }, [media.length]);

  const current = media[index];
  const currentIsVideo = current && isVideoUrl(current);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !currentIsVideo) return;
    if (isInView) v.play().catch(() => {});
    else v.pause();
  }, [isInView, currentIsVideo, current]);

  if (media.length === 0) {
    return <div className="w-full h-full flex items-center justify-center bg-[#1a1a1a]"><ImageIcon className="w-6 h-6 text-gray-600" /></div>;
  }

  if (currentIsVideo) {
    return (
      <div ref={containerRef} className="w-full h-full">
        <video ref={videoRef} src={current} muted playsInline loop preload="metadata" className="w-full h-full object-cover" />
      </div>
    );
  }

  return (
    <div ref={containerRef} className="w-full h-full">
      <img src={current} alt="Block View" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
    </div>
  );
}

export default function VenuePageContent({
  venue,
  reviews,
  liveSession = null,
}: {
  venue: any;
  reviews: any[];
  liveSession?: any | null;
}) {
  const [searchBlock, setSearchBlock] = useState('');
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const [showLivePopup, setShowLivePopup] = useState(false);
  const venueSlug = venue.slug;

  // ─── Dismissible live-event pop-up (per session) ───────────────────────────
  useEffect(() => {
    if (!liveSession) return;
    if (!liveSession.liveNow && !liveSession.claimable) return;
    try {
      const key = `sv_live_popup_${liveSession.id}`;
      if (sessionStorage.getItem(key) === '1') return;
      setShowLivePopup(true);
    } catch {
      // sessionStorage unavailable — still show
      setShowLivePopup(true);
    }
  }, [liveSession]);

  const dismissLivePopup = () => {
    if (liveSession) {
      try {
        sessionStorage.setItem(`sv_live_popup_${liveSession.id}`, '1');
      } catch {}
    }
    setShowLivePopup(false);
  };

  const sortedReviews = [...reviews].sort((a, b) => {
    const likesA = a.likes || 0;
    const likesB = b.likes || 0;
    if (likesB !== likesA) return likesB - likesA;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  const top3Reviews = sortedReviews.slice(0, 3);
  const heroMedia: { url: string; review: any }[] = [];
  top3Reviews.forEach(review => {
    const media = getReviewMedia(review);
    media.forEach(url => { heroMedia.push({ url, review }); });
  });

  useEffect(() => { if (currentHeroIndex >= heroMedia.length) setCurrentHeroIndex(0); }, [heroMedia.length, currentHeroIndex]);
  useEffect(() => {
    if (heroMedia.length <= 1) return;
    const timer = setInterval(() => { setCurrentHeroIndex((prev) => (prev + 1) % heroMedia.length); }, 5000);
    return () => clearInterval(timer);
  }, [heroMedia.length]);

  const nextHero = () => setCurrentHeroIndex((prev) => (prev + 1) % heroMedia.length);
  const prevHero = () => setCurrentHeroIndex((prev) => (prev - 1 + heroMedia.length) % heroMedia.length);

  const blocksMap: { [key: string]: any } = {};
  reviews.forEach((review) => {
    const blockNumber = review.section || 'Unknown';
    if (!blocksMap[blockNumber]) blocksMap[blockNumber] = { blockNumber, reviews: [], totalRating: 0, likes: 0 };
    blocksMap[blockNumber].reviews.push(review);
    blocksMap[blockNumber].totalRating += review.rating;
    blocksMap[blockNumber].likes += (review.likes || 0);
  });

  const blocksData = Object.values(blocksMap).map((block: any) => {
    const sortedBlockReviews = [...block.reviews].sort((a, b) => (b.likes || 0) - (a.likes || 0));
    const top3Previews = sortedBlockReviews.slice(0, 3).map((r: any) => ({ text: r.reviewText, username: r.username || 'Anonymous' }));
    const blockImages: string[] = [];
    sortedBlockReviews.forEach((r: any) => { const media = getReviewMedia(r); media.forEach(url => blockImages.push(url)); });

    return { ...block, rating: block.reviews.length > 0 ? (block.totalRating / block.reviews.length) : 0, top3Previews, blockImages };
  }).sort((a: any, b: any) => a.blockNumber.localeCompare(b.blockNumber));

  const filteredBlocks = blocksData.filter(block => block.blockNumber.toLowerCase().includes(searchBlock.toLowerCase()));

  const currentHero = heroMedia[currentHeroIndex];

  return (
    <div className="max-w-4xl mx-auto px-4 pt-6 pb-24">

      {/* ─── LIVE EVENT BLOCK ────────────────────────────────────────────────── */}
      {liveSession && (
        <div className="mb-6">
          <div className="flex items-start justify-between gap-3 mb-2">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse" />
                <span className="text-[#4ade80] text-[11px] font-bold uppercase tracking-wider">Live Event</span>
              </div>
              <h2 className="text-white font-bold text-lg md:text-xl mt-1">{liveSession.eventName}</h2>
            </div>
          </div>

          {/* Date chips + Details link (mobile + desktop) */}
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {(liveSession.dates || []).map((d: any, i: number) => (
              <span
                key={`${d.date}-${i}`}
                className="inline-flex items-center gap-1 bg-[#4ade80]/10 border border-[#4ade80]/25 text-[#4ade80] text-[11px] md:text-xs font-bold px-2.5 py-1 rounded-full"
              >
                <span className="w-1.5 h-1.5 rounded-full bg-[#4ade80]" />
                {formatChipDate(d.date)}
              </span>
            ))}
            <a
              href="#live-event-details"
              className="ml-auto text-[#4ade80] text-[11px] md:text-xs font-bold hover:underline underline-offset-2"
            >
              &gt;&gt;&gt; Details
            </a>
          </div>
        </div>
      )}

      {/* ─── HEADER ──────────────────────────────────────────────────────────── */}
      <div className="flex justify-between items-center mb-6 px-1">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-bold text-white">{venue.name}</h1>
            {venue.isVerified && <BadgeCheck className="w-5 h-5 md:w-6 md:h-6 text-[#4ade80]" />}
          </div>
          <p className="text-gray-400 text-sm mt-1">{venue.location}</p>
        </div>
        <div className="flex items-center gap-1.5 bg-[#1a1a1a] px-3 py-1.5 rounded-lg border border-white/10">
          <Armchair className="w-4 h-4 text-[#4ade80]" />
          <span className="text-white text-sm font-bold">{venue.capacity ? `~${venue.capacity.toLocaleString()}` : 'N/A'}</span>
        </div>
      </div>

      {/* ─── MEDIA + DESKTOP DETAILS PANEL ───────────────────────────────────── */}
      <div className={liveSession ? "grid grid-cols-1 lg:grid-cols-5 gap-6 mb-10" : ""}>
        <div className={liveSession ? "lg:col-span-3" : ""}>
          {heroMedia.length > 0 ? (
            <div className="relative w-full h-64 md:h-[400px] rounded-2xl overflow-hidden group border border-white/10 shadow-2xl">
              <Link
                href={`/venue/${venueSlug}/block/${currentHero?.review?.section}/row/${currentHero?.review?.row}/seat/${currentHero?.review?.seat}?highlight=${currentHero?.review?._id}`}
                className="block w-full h-full cursor-pointer"
              >
                {isVideoUrl(currentHero?.url || '') ? (
                  <video src={currentHero.url} muted playsInline autoPlay loop className="w-full h-full object-cover" />
                ) : (
                  <img src={currentHero?.url} alt="Venue View" className="w-full h-full object-cover transition-opacity duration-500 hover:opacity-90" />
                )}
              </Link>
              {heroMedia.length > 1 && (
                <>
                  <button onClick={prevHero} className="absolute left-4 top-1/2 -translate-y-1/2 bg-black/60 p-2.5 rounded-full text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80 z-10"><ChevronLeft className="w-6 h-6" /></button>
                  <button onClick={nextHero} className="absolute right-4 top-1/2 -translate-y-1/2 bg-black/60 p-2.5 rounded-full text-white backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity hover:bg-black/80 z-10"><ChevronRight className="w-6 h-6" /></button>
                </>
              )}
              {heroMedia.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 z-10">
                  {heroMedia.map((_, idx) => <button key={idx} onClick={() => setCurrentHeroIndex(idx)} className={`w-2 h-2 rounded-full transition-colors ${idx === currentHeroIndex ? 'bg-white' : 'bg-white/40'}`} />)}
                </div>
              )}
            </div>
          ) : (
            <div className="w-full h-64 md:h-[400px] bg-[#141414] rounded-2xl flex flex-col items-center justify-center border border-white/5 shadow-xl">
              <ImageIcon className="w-10 h-10 text-gray-600 mb-3" />
              <p className="text-gray-500 text-sm font-medium">No fan photos uploaded for this venue yet</p>
            </div>
          )}
        </div>

        {/* Desktop right-side Details panel */}
        {liveSession && (
          <div id="live-event-details" className="hidden lg:block lg:col-span-2 scroll-mt-24">
            <LiveEventDetails
              variant="panel"
              event={{
                id: liveSession.id,
                eventName: liveSession.eventName,
                venueName: liveSession.venueName,
                venueSlug,
                timezone: liveSession.timezone,
                dates: liveSession.dates || [],
                liveNow: liveSession.liveNow,
                claimable: liveSession.claimable,
                currentDate: liveSession.currentDate,
              }}
            />
          </div>
        )}
      </div>

      {/* Mobile inline Details */}
      {liveSession && (
        <div id="live-event-details-mobile" className="lg:hidden mb-8 scroll-mt-24">
          <LiveEventDetails
            variant="inline"
            defaultOpen={true}
            event={{
              id: liveSession.id,
              eventName: liveSession.eventName,
              venueName: liveSession.venueName,
              venueSlug,
              timezone: liveSession.timezone,
              dates: liveSession.dates || [],
              liveNow: liveSession.liveNow,
              claimable: liveSession.claimable,
              currentDate: liveSession.currentDate,
            }}
          />
        </div>
      )}

      {/* ─── SELECT BLOCK ────────────────────────────────────────────────────── */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-bold text-white">Select Block</h2>
        <div className="relative w-full md:w-80">
          <input type="text" placeholder="Search for Block..." value={searchBlock} onChange={(e) => setSearchBlock(e.target.value)} className="w-full bg-[#1a1a1a] text-white text-sm rounded-xl pl-11 pr-4 py-3 border border-white/5 focus:outline-none focus:ring-1 focus:ring-[#4ade80] transition-all" />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
        </div>
      </div>

      <div className="space-y-4">
        {filteredBlocks.map((block) => (
          <Link href={`/venue/${venueSlug}/block/${block.blockNumber}`} key={block.blockNumber} className="block bg-[#141414] rounded-2xl p-4 border border-white/5 hover:border-[#4ade80]/50 hover:shadow-[0_0_20px_rgba(74,222,128,0.1)] transition-all group cursor-pointer">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-white group-hover:text-[#4ade80] transition-colors">{block.blockNumber}</h3>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.floor(block.rating) ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-600'}`} />
                  ))}
                </div>
                <StatBadge count={block.likes} />
              </div>
            </div>

            <div className="flex gap-4 h-28">
              <div className="w-[30%] h-full relative rounded-lg overflow-hidden flex-shrink-0 border border-white/10">
                <MediaThumbnail media={block.blockImages} />
              </div>
              <div className="flex-1 flex flex-col justify-center gap-1.5 overflow-hidden">
                {block.top3Previews.map((review: any, idx: number) => (
                  <div key={idx} className="flex items-start gap-1 text-xs md:text-sm truncate">
                    <span className="text-gray-500 font-medium">@{review.username}:</span>
                    <span className="text-gray-300 truncate">"{review.text}"</span>
                  </div>
                ))}
              </div>
            </div>
          </Link>
        ))}

        {filteredBlocks.length === 0 && (
          <div className="text-center py-16 text-gray-500 bg-[#141414] rounded-2xl border border-white/5">
            <p>No blocks found for this venue yet.</p>
            <p className="text-sm mt-1">Be the first to post a review!</p>
          </div>
        )}
      </div>

      {/* ─── DISMISSIBLE LIVE-EVENT POP-UP ───────────────────────────────────── */}
      {showLivePopup && liveSession && (
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-[150] w-[90%] max-w-sm">
          <div className="relative bg-[#141414] border border-[#4ade80]/30 rounded-2xl shadow-2xl p-4 pr-10">
            <button
              onClick={dismissLivePopup}
              className="absolute top-3 right-3 p-1 text-gray-500 hover:text-white"
              aria-label="Dismiss"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#4ade80]/20 border border-[#4ade80]/30 flex items-center justify-center flex-shrink-0">
                <Plus className="w-5 h-5 text-[#4ade80]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-bold">Live Event is on</p>
                <p className="text-gray-400 text-xs mt-0.5 leading-relaxed">
                  Tap the <span className="text-[#4ade80] font-bold">+</span> button to post a review from this venue and earn a Live Wrap.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}