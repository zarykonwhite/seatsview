import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import Review from '@/models/Review';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.trim() === '') {
      return NextResponse.json({ success: true, data: [] });
    }

    // 1. Find matching venues (using regex for partial matches)
    const venues = await Venue.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { location: { $regex: query, $options: 'i' } },
        { sportType: { $regex: query, $options: 'i' } }
      ]
    }).limit(8).lean();

    // 2. Calculate real stats for these venues
    const venuesWithStats = await Promise.all(venues.map(async (venue: any) => {
      const reviews = await Review.find({ venueId: venue.name }); // 🚨 Removed .lean() here
      
      let totalRating = 0;
      reviews.forEach((r: any) => { totalRating += r.rating; });
      
      const realReviewCount = reviews.length;
      const realRating = realReviewCount > 0 ? (totalRating / realReviewCount) : 0;

      return {
        ...venue,
        realRating,
        realReviewCount,
        displayCapacity: venue.officialCapacity || venue.capacity || 0
      };
    }));

    return NextResponse.json({ success: true, data: venuesWithStats });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}