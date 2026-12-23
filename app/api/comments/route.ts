import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Comment from '@/models/Comment';
import Review from '@/models/Review';
import { createClient } from '@/lib/supabase/server';
import { getUsernameForUser } from '@/lib/profile';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const reviewId = searchParams.get('reviewId');

    if (!reviewId) {
      return NextResponse.json({ success: false, error: 'reviewId is required' }, { status: 400 });
    }

    const comments = await Comment.find({ reviewId }).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: comments });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    // 1. Auth check — only logged-in users can comment
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    await connectToDatabase();
    const body = await request.json();

    if (!body.reviewId || !body.text) {
      return NextResponse.json({ success: false, error: 'reviewId and text are required' }, { status: 400 });
    }

    // 2. Confirm the review exists
    const reviewExists = await Review.exists({ _id: body.reviewId });
    if (!reviewExists) {
      return NextResponse.json({ success: false, error: 'Review not found' }, { status: 404 });
    }

    // 3. Validate parentId if provided (must be a comment on the same review)
    let parentId: string | null = null;
    if (body.parentId) {
      const parent = await Comment.findById(body.parentId);
      if (!parent || parent.reviewId !== body.reviewId) {
        return NextResponse.json({ success: false, error: 'Invalid parent comment' }, { status: 400 });
      }
      parentId = body.parentId;
    }

    // 4. Get username from the Profile (auto-creates profile if missing)
    const username = await getUsernameForUser(user);

    const newComment = await Comment.create({
      reviewId: body.reviewId,
      parentId,
      username,
      userId: user.id,
      text: body.text,
    });

    // 5. Increment the review's comment count (top-level only)
    if (!parentId) {
      await Review.findByIdAndUpdate(body.reviewId, { $inc: { comments: 1 } });
    }

    return NextResponse.json({ success: true, data: newComment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}