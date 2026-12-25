import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Review from '@/models/Review';
import { createClient } from '@/lib/supabase/server';
import { enforceRateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    // 1. Auth check — only logged-in users can like
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    // Rate limit — 60 likes/minute per user
    const limited = await enforceRateLimit('like', user.id);
    if (limited) return limited;

    await connectToDatabase();
    const body = await request.json();

    if (!body.id) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // 2. Only review likes are supported
    if (body.type !== 'review') {
      return NextResponse.json({ success: false, error: 'Invalid type' }, { status: 400 });
    }

    // 3. Find the review
    const review = await Review.findById(body.id);
    if (!review) {
      return NextResponse.json({ success: false, error: 'Review not found' }, { status: 404 });
    }

    // 4. Toggle like from likedBy
    const likedBy: string[] = review.likedBy || [];
    const alreadyLiked = likedBy.includes(user.id);

    const updatedReview = alreadyLiked
      ? await Review.findByIdAndUpdate(
          body.id,
          { $pull: { likedBy: user.id }, $inc: { likes: -1 } },
          { new: true }
        )
      : await Review.findByIdAndUpdate(
          body.id,
          { $addToSet: { likedBy: user.id }, $inc: { likes: 1 } },
          { new: true }
        );

    return NextResponse.json({
      success: true,
      likes: Math.max(updatedReview.likes, 0),
      liked: !alreadyLiked,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}