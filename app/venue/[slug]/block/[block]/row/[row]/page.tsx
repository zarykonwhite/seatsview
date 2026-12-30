import Header from '@/components/ui/Header';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import Review from '@/models/Review';
import RowPageContent from '@/components/venue/RowPageContent';
import CreatePostButton from '@/components/ui/CreatePostButton';

export const dynamic = 'force-dynamic';

const VIDEO_REGEX = /\.(mp4|webm|ogg|mov|m4v)$/i;
const isVideo = (url: string) => VIDEO_REGEX.test(url);

export default async function RowPage({ params }: { params: Promise<{ slug: string, block: string, row: string }> }) {
  const resolvedParams = await params;
  const { slug, block, row } = resolvedParams;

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
  const reviews = await Review.find({
    venueId: venueData.name,
    section: block,
    row: row,
    moderationStatus: 'approved',
    deletedAt: null,
  }).lean();

  const seatsMap: { [key: string]: any } = {};

  reviews.forEach((review: any) => {
    const seatNumber = review.seat || 'Unknown';
    if (!seatsMap[seatNumber]) {
      seatsMap[seatNumber] = { seatNumber, reviews: [], totalRating: 0, likes: 0, image: null };
    }

    seatsMap[seatNumber].reviews.push({ username: review.username || 'Anonymous', text: review.reviewText });

    // Seat thumbnail: take the first media URL of this review — image OR video.
    // (Previously skipped videos, so a video-only seat had no thumbnail.)
    if (review.mediaUrls && review.mediaUrls.length > 0) {
      const firstMedia = review.mediaUrls.find((url: string) => url && url.trim() !== '');
      if (firstMedia) seatsMap[seatNumber].image = firstMedia;
    }

    seatsMap[seatNumber].totalRating += review.rating;
    seatsMap[seatNumber].likes += (review.likes || 0);
  });

  const seatsData = Object.values(seatsMap).map((seat: any) => ({
    ...seat,
    rating: seat.reviews.length > 0 ? (seat.totalRating / seat.reviews.length) : 0,
    topReviews: seat.reviews.slice(0, 3)
  })).sort((a: any, b: any) => a.seatNumber.localeCompare(b.seatNumber));

  const formattedVenue = JSON.parse(JSON.stringify(venueData));

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />
      <RowPageContent venue={formattedVenue} block={block} row={row} slug={slug} seatsData={seatsData} />
      <CreatePostButton />
    </main>
  );
}