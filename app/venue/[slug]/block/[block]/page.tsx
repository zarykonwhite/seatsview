import Header from '@/components/ui/Header';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import Review from '@/models/Review';
import BlockPageContent from '@/components/venue/BlockPageContent';
import CreatePostButton from '@/components/ui/CreatePostButton';

export const dynamic = 'force-dynamic';

const VIDEO_REGEX = /\.(mp4|webm|ogg|mov|m4v)$/i;
const isVideo = (url: string) => VIDEO_REGEX.test(url);

export default async function BlockPage({ params }: { params: Promise<{ slug: string, block: string }> }) {
  const resolvedParams = await params;
  const { slug, block } = resolvedParams;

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
    moderationStatus: 'approved',
    deletedAt: null,
  }).lean();

  const rowsMap: { [key: string]: any } = {};

  reviews.forEach((review: any) => {
    const rowNumber = review.row || 'Unknown';
    if (!rowsMap[rowNumber]) {
      rowsMap[rowNumber] = { rowNumber, reviews: [], totalRating: 0, likes: 0 };
    }
    rowsMap[rowNumber].reviews.push(review);
    rowsMap[rowNumber].totalRating += review.rating;
    rowsMap[rowNumber].likes += (review.likes || 0);
  });

  const rowsData = Object.values(rowsMap).map((row: any) => {
    const sortedRowReviews = [...row.reviews].sort((a, b) => {
      const likesA = a.likes || 0;
      const likesB = b.likes || 0;
      if (likesB !== likesA) return likesB - likesA;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    const topReviews = sortedRowReviews.slice(0, 3).map((r: any) => ({
      text: r.reviewText,
      username: r.username || 'Anonymous'
    }));

    // Collect media from all reviews in this row, highest-liked first.
    // Includes both images AND videos — the client renders both (video
    // gets a play-icon overlay). Field kept as `images` for compatibility.
    const images: string[] = [];
    sortedRowReviews.forEach((r: any) => {
      let urls: string[] = [];
      if (Array.isArray(r.mediaUrls) && r.mediaUrls.length > 0) {
        urls = r.mediaUrls;
      } else if (r.mediaUrl && typeof r.mediaUrl === 'string' && r.mediaUrl.trim() !== '') {
        urls = [r.mediaUrl];
      }
      urls.forEach((url: string) => {
        if (url && url.trim() !== '') {
          images.push(url);
        }
      });
    });

    return {
      ...row,
      rating: row.reviews.length > 0 ? (row.totalRating / row.reviews.length) : 0,
      topReviews,
      images
    };
  }).sort((a: any, b: any) => a.rowNumber.localeCompare(b.rowNumber));

  const formattedVenue = JSON.parse(JSON.stringify(venueData));
  const formattedRowsData = JSON.parse(JSON.stringify(rowsData));

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />
      <BlockPageContent venue={formattedVenue} block={block} slug={slug} rowsData={formattedRowsData} />
      <CreatePostButton />
    </main>
  );
}