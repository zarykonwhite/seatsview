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
import { upcomingEvents } from '@/config/events';

export const dynamic = 'force-dynamic';

export default async function Home() {
  await connectToDatabase();

  const rawVenues = await Venue.find({}).lean();
  const allVenuesWithStats = await getVenuesWithStats(rawVenues);

  // ─── Site Content from DB (admin-managed) with static fallback ────────────
  const siteDocs = await SiteContent.find({ key: { $in: ['superHero', 'hero', 'ad'] } }).lean();
  const byKey: Record<string, any> = {};
  for (const d of siteDocs as any[]) byKey[d.key] = d.data;

  // Super hero events: DB banners → enrich with venue stats, or fallback to static config
  let enrichedEvents: any[];
  if (Array.isArray(byKey.superHero) && byKey.superHero.length > 0) {
    enrichedEvents = byKey.superHero.map((banner: any) => {
      const linkedVenue = allVenuesWithStats.find((v: any) => v.name === banner.venueName);
      return {
        id: banner.id,
        title: banner.heading || '',
        subtitle: banner.subtitle || '',
        eventName: banner.eventName,
        venueId: banner.venueName,
        dates: banner.dates || '',                // event dates from banner
        mediaUrl: banner.mediaUrl,
        highlights: banner.highlights || [],
        buttonLabel: banner.buttonLabel || '',    // optional CTA on media
        buttonLink: banner.buttonLink || '',      // optional CTA link
        venueData: linkedVenue || null,
      };
    });
  } else {
    enrichedEvents = upcomingEvents.map((event) => {
      const linkedVenue = allVenuesWithStats.find((v: any) => v.name === event.venueId);
      return { ...event, buttonLabel: '', buttonLink: '', venueData: linkedVenue || null };
    });
  }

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

  const formattedAllVenues = JSON.parse(JSON.stringify(allVenuesWithStats));
  const formattedTrending = JSON.parse(JSON.stringify(trendingVenues));
  const formattedMostVisited = JSON.parse(JSON.stringify(mostVisitedVenues));
  const formattedEvents = JSON.parse(JSON.stringify(enrichedEvents));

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