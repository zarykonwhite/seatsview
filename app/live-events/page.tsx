import Header from '@/components/ui/Header';
import LiveEventDetails from '@/components/venue/LiveEventDetails';
import Link from 'next/link';
import Image from 'next/image';
import { Play, Trophy, MapPin, Armchair, Star } from 'lucide-react';
import connectToDatabase from '@/lib/mongodb';
import SiteContent from '@/models/SiteContent';
import Venue from '@/models/Venue';
import { getVenuesWithStats } from '@/lib/venueUtils';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Live Events — SeatsView',
  description:
    'See which live events are on right now at your favourite venues. Post a review from the venue and earn a Live Wrap.',
};

const VIDEO_REGEX = /\.(mp4|webm|ogg|mov|m4v)$/i;
const isVideo = (url: string) => VIDEO_REGEX.test(url);

/** Local (date, HH:mm, timezone) → UTC ms. */
function zonedTimeToUtc(date: string, time: string, timeZone: string): number {
  try {
    const [y, m, d] = date.split('-').map(Number);
    const [hh, mm] = time.split(':').map(Number);
    const guess = Date.UTC(y, m - 1, d, hh, mm, 0, 0);
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const parts = fmt.formatToParts(new Date(guess));
    const get = (t: string) => parts.find((p) => p.type === t)?.value || '0';
    const zonedGuess = Date.UTC(
      Number(get('year')),
      Number(get('month')) - 1,
      Number(get('day')),
      Number(get('hour')) % 24,
      Number(get('minute')),
      0,
      0
    );
    return guess + (guess - zonedGuess);
  } catch {
    return NaN;
  }
}

interface EnrichedEvent {
  id: string;
  eventName: string;
  venueName: string;
  venueSlug: string | null;
  venueLocation: string | null;
  venueCapacity: number;
  venueRating: number;
  venueReviewCount: number;
  mediaUrl: string;
  heading: string;
  subtitle: string;
  buttonLabel: string;
  buttonLink: string;
  highlights: string[];
  dates: { date: string; startTime: string; endTime: string; details: string }[];
  timezone: string;
  liveNow: boolean;
  claimable: boolean;
}

export default async function LiveEventsPage() {
  await connectToDatabase();

  // 1. Read all live event sessions from SiteContent
  const doc: any = await SiteContent.findOne({ key: 'superHero' }).lean();
  const sessions: any[] = Array.isArray(doc?.data) ? doc.data : [];

  // 2. Enrich with venue stats
  const venueNames = Array.from(new Set(sessions.map((s: any) => s.venueName).filter(Boolean)));
  const rawVenues = await Venue.find({ name: { $in: venueNames } }).lean();
  const venuesWithStats = await getVenuesWithStats(rawVenues);
  const statsByName: Record<string, any> = {};
  venuesWithStats.forEach((v: any) => {
    statsByName[v.name] = v;
  });

  const now = Date.now();

  const events: EnrichedEvent[] = sessions.map((s: any) => {
    const venue = statsByName[s.venueName] || null;
    const dates = Array.isArray(s.dates)
      ? [...s.dates].sort((a: any, b: any) =>
          `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`)
        )
      : [];

    let liveNow = false;
    let claimable = false;
    for (const d of dates) {
      const startMs = zonedTimeToUtc(d.date, d.startTime, s.timezone);
      const endMs = zonedTimeToUtc(d.date, d.endTime, s.timezone);
      if (Number.isNaN(startMs) || Number.isNaN(endMs)) continue;
      if (now >= startMs && now <= endMs) liveNow = true;
      if (now >= startMs - 3600000 && now <= endMs + 3600000) claimable = true;
    }

    return {
      id: s.id,
      eventName: s.eventName,
      venueName: s.venueName,
      venueSlug: venue?.slug || null,
      venueLocation: venue?.location || null,
      venueCapacity: venue?.displayCapacity || 0,
      venueRating: venue?.realRating || 0,
      venueReviewCount: venue?.realReviewCount || 0,
      mediaUrl: s.mediaUrl,
      heading: s.heading || '',
      subtitle: s.subtitle || '',
      buttonLabel: s.buttonLabel || '',
      buttonLink: s.buttonLink || '',
      highlights: Array.isArray(s.highlights) ? s.highlights.filter(Boolean) : [],
      dates,
      timezone: s.timezone,
      liveNow,
      claimable,
    };
  });

  // Live first, then nearest upcoming
  events.sort((a, b) => {
    if (a.liveNow !== b.liveNow) return a.liveNow ? -1 : 1;
    if (a.claimable !== b.claimable) return a.claimable ? -1 : 1;
    const tA = a.dates[0] ? zonedTimeToUtc(a.dates[0].date, a.dates[0].startTime, a.timezone) : Infinity;
    const tB = b.dates[0] ? zonedTimeToUtc(b.dates[0].date, b.dates[0].startTime, b.timezone) : Infinity;
    return tA - tB;
  });

  const jsonSafeEvents = JSON.parse(JSON.stringify(events));

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />

      <div className="max-w-5xl mx-auto px-4 pt-8">

        {/* Heading */}
        <div className="mb-6">
          <h1 className="text-2xl md:text-3xl font-bold text-white uppercase tracking-wide">
            Live Events
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Events currently running or coming up — post a review from the venue to earn a Live Wrap.
          </p>
        </div>

        {/* Info block — what you earn */}
        <div className="bg-[#141414] border border-[#4ade80]/20 rounded-2xl p-4 md:p-5 mb-8">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#4ade80]/15 border border-[#4ade80]/30 flex items-center justify-center flex-shrink-0">
              <Trophy className="w-4 h-4 text-[#4ade80]" />
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-white font-bold text-sm md:text-base">
                Earn a Live Wrap
              </h2>
              <ul className="text-gray-400 text-xs md:text-sm mt-1.5 space-y-1 list-disc list-inside">
                <li>Be at the venue during the event — GPS verified within 500 m.</li>
                <li>Post a review with a <strong className="text-white">video</strong> shot on your camera (no gallery uploads).</li>
                <li>Add up to 2 photos or 1 panorama — also shot live from your camera.</li>
                <li>Live Wraps are collectible — shown on your profile, shareable to your story.</li>
                <li>One Live Wrap per event date. Multi-day events = one per day.</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Events list */}
        {jsonSafeEvents.length === 0 ? (
          <div className="text-center py-20 bg-[#141414] rounded-2xl border border-white/5">
            <p className="text-gray-500 text-sm">No live events right now.</p>
            <p className="text-gray-600 text-xs mt-1">Check back soon — new events are added regularly.</p>
          </div>
        ) : (
          <div className="space-y-8">
            {jsonSafeEvents.map((ev: EnrichedEvent) => {
              const venueHref = ev.venueSlug ? `/venue/${ev.venueSlug}` : '#';
              const heading = ev.heading || ev.eventName;
              return (
                <div
                  key={ev.id}
                  id={ev.id}
                  className="grid grid-cols-1 lg:grid-cols-5 gap-4 items-start scroll-mt-24"
                >
                  {/* Media card (2/3 width on desktop) */}
                  <div className="lg:col-span-3">
                    <div className="relative rounded-2xl overflow-hidden bg-black border border-white/10 group">
                      <Link href={venueHref} className="block relative aspect-[16/10]">
                        {isVideo(ev.mediaUrl) ? (
                          <video
                            src={ev.mediaUrl}
                            muted
                            playsInline
                            autoPlay
                            loop
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        ) : (
                          <Image
                            src={ev.mediaUrl}
                            alt={heading}
                            fill
                            sizes="(max-width: 1024px) 100vw, 60vw"
                            className="object-cover group-hover:scale-105 transition-transform duration-500"
                          />
                        )}

                        {/* Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent p-4 md:p-6 flex flex-col justify-end">
                          <div className="flex flex-wrap items-end justify-between gap-3">
                            <div className="min-w-0">
                              <h3 className="text-white font-black text-2xl md:text-4xl italic tracking-tight drop-shadow-xl">
                                {heading}
                              </h3>
                              {ev.subtitle && (
                                <p className="text-gray-200 text-xs md:text-sm mt-1 max-w-md drop-shadow-md">
                                  {ev.subtitle}
                                </p>
                              )}
                            </div>
                            <Link
                              href={venueHref}
                              className="flex-shrink-0 bg-white text-black text-xs font-bold px-4 py-2 rounded-full hover:bg-[#4ade80] transition-colors"
                            >
                              {ev.buttonLabel || 'REVIEW NOW'}
                            </Link>
                          </div>
                        </div>

                        {/* LIVE NOW pill */}
                        {ev.liveNow && (
                          <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-[#4ade80] text-black text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                            <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
                            Live Now
                          </div>
                        )}
                      </Link>
                    </div>

                    {/* Meta row under media */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-white font-bold text-sm md:text-base truncate">
                          {ev.eventName}
                        </p>
                        <p className="text-gray-400 text-xs truncate flex items-center gap-1">
                          <MapPin className="w-3 h-3 flex-shrink-0" />
                          {ev.venueName}
                          {ev.venueLocation ? ` • ${ev.venueLocation}` : ''}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 text-xs">
                        <div className="flex items-center gap-1 bg-white/5 px-2.5 py-1 rounded-lg">
                          <Armchair className="w-3.5 h-3.5 text-gray-400" />
                          <span className="text-white font-bold">
                            {ev.venueCapacity ? `~${ev.venueCapacity.toLocaleString()}` : 'N/A'}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              className={`w-3 h-3 ${
                                i < Math.floor(ev.venueRating)
                                  ? 'text-[#4ade80] fill-[#4ade80]'
                                  : 'text-gray-600'
                              }`}
                            />
                          ))}
                          <span className="text-gray-500 ml-1">({ev.venueReviewCount})</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Details panel (2/5 width on desktop) */}
                  <div className="lg:col-span-2">
                    <LiveEventDetails
                      variant="panel"
                      event={{
                        id: ev.id,
                        eventName: ev.eventName,
                        venueName: ev.venueName,
                        venueSlug: ev.venueSlug,
                        timezone: ev.timezone,
                        dates: ev.dates,
                        liveNow: ev.liveNow,
                        claimable: ev.claimable,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}