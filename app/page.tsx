import Header from '@/components/ui/Header';
import HeroCarousel from '@/components/home/HeroCarousel';
import SponsorBanner from '@/components/home/SponsorBanner';
import VenueSection from '@/components/home/VenueSection';
import SuperHeroCarousel from '@/components/home/SuperHeroCarousel';
import CreatePostButton from '@/components/ui/CreatePostButton';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import SiteContent from '@/models/SiteContent';
import { getVenuesWithStats } from '@/lib/venueUtils';
import { heroBanners as staticHeroBanners, sponsorBanners as staticSponsorBanners } from '@/lib/mockData';

export const dynamic = 'force-dynamic';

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

export default async function Home() {
  await connectToDatabase();

  const rawVenues = await Venue.find({}).lean();
  const allVenuesWithStats = await getVenuesWithStats(rawVenues);

  // ─── Site Content from DB (admin-managed) with static fallback ────────────
  const siteDocs = await SiteContent.find({ key: { $in: ['superHero', 'hero', 'ad'] } }).lean();
  const byKey: Record<string, any> = {};
  for (const d of siteDocs as any[]) byKey[d.key] = d.data;

  // ─── Live Events: build the exact API shape (max 5, live first) ──────────
  const sessions: any[] = Array.isArray(byKey.superHero) ? byKey.superHero : [];
  const statsByName: Record<string, any> = {};
  allVenuesWithStats.forEach((v: any) => {
    statsByName[v.name] = v;
  });

  const now = Date.now();

  let liveEvents: any[] = sessions.map((s: any) => {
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
      venueLikes: venue?.realLikes || 0,
      mediaUrl: s.mediaUrl,
      heading: s.heading || '',
      subtitle: s.subtitle || '',
      buttonLabel: s.buttonLabel || '',
      buttonLink: s.buttonLink || '',
      dates,
      timezone: s.timezone,
      latitude: s.latitude,
      longitude: s.longitude,
      radiusMeters: s.radiusMeters || 500,
      liveNow,
      claimable,
    };
  });

  // Sort: live first → then nearest upcoming date
  liveEvents.sort((a: any, b: any) => {
    if (a.liveNow !== b.liveNow) return a.liveNow ? -1 : 1;
    if (a.claimable !== b.claimable) return a.claimable ? -1 : 1;
    const tA = a.dates[0] ? zonedTimeToUtc(a.dates[0].date, a.dates[0].startTime, a.timezone) : Infinity;
    const tB = b.dates[0] ? zonedTimeToUtc(b.dates[0].date, b.dates[0].startTime, b.timezone) : Infinity;
    return tA - tB;
  });

  // Homepage carousel shows only the 5 closest/live events
  const topLiveEvents = liveEvents.slice(0, 5);

  // Hero banners: DB → fallback to static
  const heroBanners =
    Array.isArray(byKey.hero) && byKey.hero.length > 0
      ? byKey.hero.filter((b: any) => b.enabled)
      : staticHeroBanners;

  // Ad widget: DB → fallback to static
  const adWidget =
    byKey.ad && typeof byKey.ad === 'object'
      ? (byKey.ad.enabled ? byKey.ad : null)
      : staticSponsorBanners[0] || null;

  // ─── Sorting ──────────────────────────────────────────────────────────────
  const trendingVenues = [...allVenuesWithStats]
    .sort((a, b) => {
      const viewsA = a.recentViews || 0;
      const viewsB = b.recentViews || 0;
      if (viewsB !== viewsA) return viewsB - viewsA;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    })
    .slice(0, 10);

  const mostVisitedVenues = [...allVenuesWithStats]
    .sort((a, b) => {
      const viewsA = a.realViews || 0;
      const viewsB = b.realViews || 0;
      if (viewsB !== viewsA) return viewsB - viewsA;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    })
    .slice(0, 10);

  const formattedTrending = JSON.parse(JSON.stringify(trendingVenues));
  const formattedMostVisited = JSON.parse(JSON.stringify(mostVisitedVenues));
  const formattedEvents = JSON.parse(JSON.stringify(topLiveEvents));

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-20">
      <Header />

      <div className="max-w-7xl mx-auto pt-4 space-y-8 lg:px-0">

        {formattedEvents.length > 0 && <SuperHeroCarousel events={formattedEvents} />}

        {heroBanners.length > 0 && (
          <div>
            <h2 className="text-white font-bold text-xl px-4 lg:px-0 mb-4">Featured</h2>
            <HeroCarousel banners={heroBanners} />
          </div>
        )}

        <VenueSection title="Trending" venues={formattedTrending} />

        {adWidget && <SponsorBanner banner={adWidget} />}

        <VenueSection title="Most Visited" venues={formattedMostVisited} />

      </div>
      <CreatePostButton />
    </main>
  );
}