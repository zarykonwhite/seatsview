import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const resolvedParams = await params;
    await connectToDatabase();
    
    // Increment both total views and recent views (for trending)
    await Venue.findOneAndUpdate(
      { slug: resolvedParams.slug },
      { 
        $inc: { 
          views: 1, 
          recentViews: 1 
        } 
      }
    );
    
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}