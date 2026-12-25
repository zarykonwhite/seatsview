import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Review from '@/models/Review';
import { createClient } from '@/lib/supabase/server';
import { enforceRateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    // 1. Auth check — only logged-in users can bookmark
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    // Rate limit — 30 bookmarks/minute per user
    const limited = await enforceRateLimit('bookmark', user.id);
    if (limited) return limited;

    await connectToDatabase();
    const body = await request.json();

    if (!body.id) {
      return NextResponse.json({ success: false, error: 'Review ID is required' }, { status: 400 });
    }

    // 2. Find the review
    const review = await Review.findById(body.id);
    if (!review) {
      return NextResponse.json({ success: false, error: 'Review not found' }, { status: 404 });
    }

    // 3. Toggle bookmark
    const bookmarkedBy: string[] = review.bookmarkedBy || [];
    const alreadyBookmarked = bookmarkedBy.includes(user.id);

    const updatedReview = alreadyBookmarked
      ? await Review.findByIdAndUpdate(
          body.id,
          { $pull: { bookmarkedBy: user.id } },
          { new: true }
        )
      : await Review.findByIdAndUpdate(
          body.id,
          { $addToSet: { bookmarkedBy: user.id } },
          { new: true }
        );

    return NextResponse.json({
      success: true,
      bookmarked: !alreadyBookmarked,
      bookmarks: updatedReview.bookmarkedBy?.length || 0,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}