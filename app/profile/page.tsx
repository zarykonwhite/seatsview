import Header from '@/components/ui/Header';
import CreatePostButton from '@/components/ui/CreatePostButton';
import ProfileContent from '@/components/profile/ProfileContent';
import connectToDatabase from '@/lib/mongodb';
import Review from '@/models/Review';
import Venue from '@/models/Venue';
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

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  // Defense in depth — proxy.ts also protects /profile
  if (!user) redirect('/sign-in?next=/profile');

  await connectToDatabase();

  const profile = await getOrCreateProfile(user);

  const [myReviews, likedReviews, bookmarkedReviews] = await Promise.all([
    // My Reviews — all statuses (owner sees their own pending/flagged with badge)
    Review.find({ userId: user.id })
      .sort({ createdAt: -1 })
      .lean(),
    // Liked — only approved, non-deleted (can't show hidden content)
    Review.find({
      likedBy: user.id,
      moderationStatus: 'approved',
      deletedAt: null,
    })
      .sort({ createdAt: -1 })
      .lean(),
    // Bookmarked — only approved, non-deleted
    Review.find({
      bookmarkedBy: user.id,
      moderationStatus: 'approved',
      deletedAt: null,
    })
      .sort({ createdAt: -1 })
      .lean(),
  ]);

  const [myWithSlugs, likedWithSlugs, bookmarkedWithSlugs] = await Promise.all([
    attachVenueSlugs(myReviews),
    attachVenueSlugs(likedReviews),
    attachVenueSlugs(bookmarkedReviews),
  ]);

  const formattedProfile = JSON.parse(JSON.stringify(profile));
  const formattedMyReviews = JSON.parse(JSON.stringify(myWithSlugs));
  const formattedLiked = JSON.parse(JSON.stringify(likedWithSlugs));
  const formattedBookmarked = JSON.parse(JSON.stringify(bookmarkedWithSlugs));

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />
      <ProfileContent
        profile={formattedProfile}
        myReviews={formattedMyReviews}
        likedReviews={formattedLiked}
        bookmarkedReviews={formattedBookmarked}
        currentUserId={user.id}
      />
      <CreatePostButton />
    </main>
  );
}