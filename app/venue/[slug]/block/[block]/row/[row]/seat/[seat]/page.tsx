import Header from '@/components/ui/Header';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import Review from '@/models/Review';
import SeatPageContent from '@/components/venue/SeatPageContent';
import CreatePostButton from '@/components/ui/CreatePostButton';
import ViewTracker from '@/components/ui/ViewTracker';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

export default async function SeatPage({ 
  params,
  searchParams 
}: { 
  params: Promise<{ slug: string, block: string, row: string, seat: string }>;
  searchParams: Promise<{ highlight?: string }>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const { slug, block, row, seat } = resolvedParams;
  const highlightId = resolvedSearchParams.highlight;

  await connectToDatabase();

  // Authenticate user to get currentUserId for ownership checks
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const currentUserId = user?.id ?? null;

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
    seat: seat,
    moderationStatus: 'approved',
    deletedAt: null,
  })
    .sort({ createdAt: -1 })
    .lean();

  const uniqueEvents = Array.from(new Set(reviews.map((r: any) => r.eventName).filter(Boolean)));
  
  const formattedVenue = JSON.parse(JSON.stringify(venueData));
  const formattedReviews = JSON.parse(JSON.stringify(reviews));

  return (
    <main className="min-h-screen bg-[#0f0f0f]">
      <Header />
      {/* 🚨 INVISIBLE TRACKER */}
      <ViewTracker slug={slug} />
      
      <SeatPageContent 
        venue={formattedVenue} 
        block={block} 
        row={row} 
        seat={seat} 
        slug={slug}
        reviews={formattedReviews} 
        uniqueEvents={uniqueEvents}
        highlightId={highlightId}
        currentUserId={currentUserId}
      />
      <CreatePostButton />
    </main>
  );
}