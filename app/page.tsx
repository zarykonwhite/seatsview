import Header from '@/components/ui/Header';
import HeroCarousel from '@/components/ui/HeroCarousel';
import SponsorBanner from '@/components/ui/SponsorBanner';
import VenueSection from '@/components/venue/VenueSection';
import SuperHeroCarousel from '@/components/ui/SuperHeroCarousel';
import { heroBanners, sponsorBanners, trendingVenues, mostVisitedVenues } from '@/lib/mockData';

export default function Home() {
  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-20">
      <Header />
      
      {/* Removed pt-4 to close the gap. Added space-y-8 to separate sections cleanly */}
      <div className="max-w-7xl mx-auto pt-2 space-y-8">
        
        <SuperHeroCarousel />

        <div>
          <h2 className="text-white font-bold text-xl px-4 md:px-0 mb-4">Hot Deals</h2>
          <HeroCarousel banners={heroBanners} />
        </div>

        <VenueSection title="Trending" venues={trendingVenues} />
        
        <SponsorBanner banner={sponsorBanners[0]} />
        
        <VenueSection title="Most Visited" venues={mostVisitedVenues} />
      </div>
    </main>
  );
}