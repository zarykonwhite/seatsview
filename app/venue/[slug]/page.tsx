import Header from '@/components/ui/Header';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import Review from '@/models/Review';
import VenuePageContent from '@/components/venue/VenuePageContent';
import CreatePostButton from '@/components/ui/CreatePostButton';

export const dynamic = 'force-dynamic';

export default async function VenuePage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  await connectToDatabase();

  const venueData = await Venue.findOne({ slug }).lean();

  if (!venueData) {
    return (
      <main className="min-h-screen bg-[#0f0f0f] pb-24">
        <Header />
        <div className="max-w-4xl mx-auto px-4 pt-20 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Venue Not Found</h1>
          <p className="text-gray-400">We couldn't find a venue with that name.</p>
        </div>
      </main>
    );
  }

  // Public fetch — only approved, non-deleted reviews
  const reviewsData = await Review.find({
    venueId: venueData.name,
    moderationStatus: 'approved',
    deletedAt: null,
  }).lean();

  const formattedVenue = JSON.parse(JSON.stringify(venueData));
  const formattedReviews = JSON.parse(JSON.stringify(reviewsData));

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />
      <VenuePageContent venue={formattedVenue} reviews={formattedReviews} />
      <CreatePostButton />
    </main>
  );
}