import Header from '@/components/ui/Header';
import CreatePostButton from '@/components/ui/CreatePostButton';
import ProfileContent from '@/components/profile/ProfileContent';
import connectToDatabase from '@/lib/mongodb';
import Review from '@/models/Review';
import Venue from '@/models/Venue';
import LiveWrap from '@/models/LiveWrap';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile } from '@/lib/profile';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

async function attachVenueSlugs(reviews: any[]) {
  if (reviews.length === 0) return [];
  const names = Array.from(new Set(reviews.map((r: any) => r.venueId).filter(Boolean)));
  const venues = await Venue.find({ name: { $in: names } }).select('name slug').lean();
  const slugByName: Record<string, string> = {};
  venues.forEach((v: any) => { slugByName[v.name] = v.slug; });
  return reviews.map((r: any) => ({ ...r, venueSlug: slugByName[r.venueId] || null }));
}

/**
 * Enrich each Live Wrap with the linked review's media + seat fields
 * (needed by the LiveWrapCard renderer — video/poster/block/row/seat).
 */
async function enrichLiveWraps(wraps: any[]): Promise<any[]> {
  if (wraps.length === 0) return [];

  const reviewIds = wraps.map((w: any) => w.reviewId).filter(Boolean);
  const reviews = await Review.find({ _id: { $in: reviewIds } })
    .select('_id mediaUrls section row seat')
    .lean();

  const byId: Record<string, any> = {};
  reviews.forEach((r: any) => { byId[String(r._id)] = r; });

  return wraps.map((w: any) => {
    const review = byId[w.reviewId];
    const media: string[] = Array.isArray(review?.mediaUrls)
      ? review.mediaUrls.filter((u: string) => u && u.trim() !== '')
      : [];

    const videoUrl = media.find((u: string) => /\.(mp4|webm|ogg|mov|m4v)$/i.test(u)) || null;
    const posterUrl = media.find((u: string) => !/\.(mp4|webm|ogg|mov|m4v)$/i.test(u)) || null;

    return {
      _id: String(w._id),
      username: w.username,
      eventName: w.eventName,
      venueName: w.venueName,
      venueSlug: w.venueSlug,
      eventDate: w.eventDate,
      streak: w.streak || 0,
      level: w.level || 0,
      levelProgress: w.levelProgress || 0,
      nationalRank: w.nationalRank || 0,
      videoUrl,
      posterUrl,
      block: review?.section || null,
      row: review?.row || null,
      seat: review?.seat || null,
      venueLogoUrl: w.venueLogoUrl || null,
      eventLogoUrl: w.eventLogoUrl || null,
    };
  });
}

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Defense in depth — proxy.ts also protects /profile
  if (!user) redirect('/sign-in?next=/profile');

  await connectToDatabase();

  const profile = await getOrCreateProfile(user);

  const [myReviews, likedReviews, bookmarkedReviews, wraps] = await Promise.all([
    Review.find({ userId: user.id })
      .sort({ createdAt: -1 })
      .lean(),
    Review.find({
      likedBy: user.id,
      moderationStatus: 'approved',
      deletedAt: null,
    })
      .sort({ createdAt: -1 })
      .lean(),
    Review.find({
      bookmarkedBy: user.id,
      moderationStatus: 'approved',
      deletedAt: null,
    })
      .sort({ createdAt: -1 })
      .lean(),
    LiveWrap.find({ userId: user.id }).sort({ createdAt: -1 }).lean(),
  ]);

  const [myWithSlugs, likedWithSlugs, bookmarkedWithSlugs, enrichedWraps] = await Promise.all([
    attachVenueSlugs(myReviews),
    attachVenueSlugs(likedReviews),
    attachVenueSlugs(bookmarkedReviews),
    enrichLiveWraps(wraps),
  ]);

  const formattedProfile = JSON.parse(JSON.stringify(profile));
  const formattedMyReviews = JSON.parse(JSON.stringify(myWithSlugs));
  const formattedLiked = JSON.parse(JSON.stringify(likedWithSlugs));
  const formattedBookmarked = JSON.parse(JSON.stringify(bookmarkedWithSlugs));
  const formattedWraps = JSON.parse(JSON.stringify(enrichedWraps));

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />
      <ProfileContent
        profile={formattedProfile}
        myReviews={formattedMyReviews}
        likedReviews={formattedLiked}
        bookmarkedReviews={formattedBookmarked}
        liveWraps={formattedWraps}
        currentUserId={user.id}
      />
      <CreatePostButton />
    </main>
  );
}