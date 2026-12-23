import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import Review from '@/models/Review';

export const dynamic = 'force-dynamic';

/** Escape regex metacharacters so user input is matched literally (fixes #42). */
function escapeRegex(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function GET(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query || query.trim() === '') {
      return NextResponse.json({ success: true, data: [] });
    }

    const escaped = escapeRegex(query.trim());

    // 1. Find matching venues (partial match, escaped input)
    const venues = await Venue.find({
      $or: [
        { name: { $regex: escaped, $options: 'i' } },
        { location: { $regex: escaped, $options: 'i' } },
        { sportType: { $regex: escaped, $options: 'i' } }
      ]
    }).limit(8).lean();

    if (venues.length === 0) {
      return NextResponse.json({ success: true, data: [] });
    }

    // 2. One aggregation for all matched venues (fixes N+1 #43)
    const venueNames = venues.map((v: any) => v.name);

    const stats = await Review.aggregate([
      { $match: { venueId: { $in: venueNames } } },
      {
        $group: {
          _id: '$venueId',
          realReviewCount: { $sum: 1 },
          // #44 — NaN guard: treat missing/invalid ratings as 0
          totalRating: {
            $sum: {
              $cond: [
                { $and: [{ $isNumber: '$rating' }, { $gte: ['$rating', 1] }, { $lte: ['$rating', 5] }] },
                '$rating',
                0,
              ],
            },
          },
        },
      },
    ]);

    const statsByName: Record<string, { realReviewCount: number; totalRating: number }> = {};
    stats.forEach((s: any) => {
      statsByName[s._id] = {
        realReviewCount: s.realReviewCount,
        totalRating: s.totalRating,
      };
    });

    const venuesWithStats = venues.map((venue: any) => {
      const s = statsByName[venue.name] || { realReviewCount: 0, totalRating: 0 };
      const realRating = s.realReviewCount > 0 ? s.totalRating / s.realReviewCount : 0;

      return {
        ...venue,
        realRating,
        realReviewCount: s.realReviewCount,
        displayCapacity: venue.officialCapacity || venue.capacity || 0,
      };
    });

    return NextResponse.json({ success: true, data: venuesWithStats });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}