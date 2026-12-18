import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Review from '@/models/Review';
import Comment from '@/models/Comment';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    await connectToDatabase();
    const body = await request.json();

    if (!body.id || !body.type || body.action === undefined) {
      return NextResponse.json({ success: false, error: 'Missing required fields' }, { status: 400 });
    }

    // Determine if we are liking a Review or a Comment
    const Model = body.type === 'review' ? Review : Comment;
    
    // action: 'like' or 'unlike'
    const increment = body.action === 'like' ? 1 : -1;

    // Update the DB: find by ID and increment/decrement the likes field
    const updatedDoc = await Model.findByIdAndUpdate(
      body.id,
      { $inc: { likes: increment } },
      { new: true } 
    );

    if (!updatedDoc) {
      return NextResponse.json({ success: false, error: 'Document not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, likes: updatedDoc.likes });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}