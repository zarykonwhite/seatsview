import Header from '@/components/ui/Header';
import HeroCarousel from '@/components/home/HeroCarousel';
import SponsorBanner from '@/components/home/SponsorBanner';
import VenueSection from '@/components/home/VenueSection';
import SuperHeroCarousel from '@/components/home/SuperHeroCarousel';
import CreatePostButton from '@/components/ui/CreatePostButton';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import { getVenuesWithStats } from '@/lib/venueUtils';
import { heroBanners, sponsorBanners } from '@/lib/mockData';
import { upcomingEvents } from '@/config/events';

export const dynamic = 'force-dynamic';

export default async function Home() {
  await connectToDatabase();

  const rawVenues = await Venue.find({}).lean();
  const allVenuesWithStats = await getVenuesWithStats(rawVenues);

  // Enrich Events with real Venue Data
  const enrichedEvents = upcomingEvents.map(event => {
    const linkedVenue = allVenuesWithStats.find(v => v.name === event.venueId);
    return {
      ...event,
      venueData: linkedVenue || null
    };
  });

  // Sort for Trending
  const trendingVenues = [...allVenuesWithStats]
    .sort((a, b) => {
      const viewsA = a.recentViews || 0;
      const viewsB = b.recentViews || 0;
      if (viewsB !== viewsA) return viewsB - viewsA;
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    })
    .slice(0, 10);

  // Sort for Most Visited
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
        
        <SuperHeroCarousel events={formattedEvents} />

        <div>
          {/* 🚨 CHANGED HEADING HERE 🚨 */}
          <h2 className="text-white font-bold text-xl px-4 lg:px-0 mb-4">Featured</h2>
          <HeroCarousel banners={heroBanners} />
        </div>

        <VenueSection title="Trending" venues={formattedTrending} />
        
        <SponsorBanner banner={sponsorBanners[0]} />
        
        <VenueSection title="Most Visited" venues={formattedMostVisited} />

      </div>
      <CreatePostButton />
    </main>
  );
}