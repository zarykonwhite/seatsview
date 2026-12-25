import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Comment from '@/models/Comment';
import Review from '@/models/Review';
import { createClient } from '@/lib/supabase/server';
import { getUsernameForUser } from '@/lib/profile';
import { moderateText } from '@/lib/moderation';
import { enforceRateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const reviewId = searchParams.get('reviewId');

    if (!reviewId) {
      return NextResponse.json({ success: false, error: 'reviewId is required' }, { status: 400 });
    }

    // Only show approved, non-deleted comments to the public
    const comments = await Comment.find({
      reviewId,
      moderationStatus: 'approved',
      deletedAt: null,
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ success: true, data: comments });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    // 1. Auth check
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    // Rate limit — 20 comments/hour per user
    const limited = await enforceRateLimit('commentCreate', user.id);
    if (limited) return limited;

    await connectToDatabase();
    const body = await request.json();

    if (!body.reviewId || !body.text) {
      return NextResponse.json({ success: false, error: 'reviewId and text are required' }, { status: 400 });
    }

    // 2. Confirm the review exists AND is approved
    const review = await Review.findById(body.reviewId).select('moderationStatus deletedAt').lean();
    if (!review) {
      return NextResponse.json({ success: false, error: 'Review not found' }, { status: 404 });
    }
    if ((review as any).moderationStatus !== 'approved' || (review as any).deletedAt) {
      return NextResponse.json({ success: false, error: 'Cannot comment on this review' }, { status: 400 });
    }

    // 3. Validate parentId if provided
    let parentId: string | null = null;
    if (body.parentId) {
      const parent = await Comment.findById(body.parentId);
      if (!parent || parent.reviewId !== body.reviewId) {
        return NextResponse.json({ success: false, error: 'Invalid parent comment' }, { status: 400 });
      }
      parentId = body.parentId;
    }

    // 4. MODERATION — text only (no media on comments)
    const textResult = await moderateText(body.text);
    const moderationFlags = [...textResult.flags];
    const verdict: 'approved' | 'flagged' = textResult.flags.length > 0 || textResult.failed ? 'flagged' : 'approved';

    // 5. Get username
    const username = await getUsernameForUser(user);

    // 6. Create the comment with moderation status
    const newComment = await Comment.create({
      reviewId: body.reviewId,
      parentId,
      username,
      userId: user.id,
      text: body.text,
      moderationStatus: verdict,
      moderationFlags,
    });

    // 7. Increment comment count only if approved (top-level only)
    if (verdict === 'approved' && !parentId) {
      await Review.findByIdAndUpdate(body.reviewId, { $inc: { comments: 1 } });
    }

    return NextResponse.json({ success: true, data: newComment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}