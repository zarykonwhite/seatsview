import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Comment from '@/models/Comment';
import Review from '@/models/Review'; // 🚨 Import Review model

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
    await connectToDatabase();
    const body = await request.json();

    if (!body.reviewId || !body.text) {
      return NextResponse.json({ success: false, error: 'reviewId and text are required' }, { status: 400 });
    }

    const newComment = await Comment.create({
      reviewId: body.reviewId,
      parentId: body.parentId || null,
      username: body.username || 'Anonymous',
      text: body.text,
    });

    // 🚨 INCREMENT THE REVIEW'S COMMENT COUNT 🚨
    // Only increment if it's a top-level comment (not a reply)
    if (!body.parentId) {
      await Review.findByIdAndUpdate(body.reviewId, { $inc: { comments: 1 } });
    }

    return NextResponse.json({ success: true, data: newComment }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}