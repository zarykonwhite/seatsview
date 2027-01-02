import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import LiveWrap from '@/models/LiveWrap';
import Profile from '@/models/Profile';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/**
 * GET /api/live-wraps
 * Query params:
 *   ?userId=<supabase id>  → list that user's Live Wraps (public — profiles are public)
 *   (no param)             → list the signed-in user's Live Wraps
 *
 * Returns the wraps newest-first, plus the user's bands/level/streak/rank
 * so the profile tab can render the header.
 */
export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    let userId = searchParams.get('userId');

    if (!userId) {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        return NextResponse.json(
          { success: false, error: 'Not authenticated' },
          { status: 401 }
        );
      }
      userId = user.id;
    }

    const [wraps, profile] = await Promise.all([
      LiveWrap.find({ userId }).sort({ createdAt: -1 }).lean(),
      Profile.findOne({ userId })
        .select('username bands level liveStreak reviewCount nationalRank')
        .lean(),
    ]);

    const formattedWraps = JSON.parse(JSON.stringify(wraps));
    const formattedProfile = profile ? JSON.parse(JSON.stringify(profile)) : null;

    return NextResponse.json({
      success: true,
      data: {
        wraps: formattedWraps,
        profile: formattedProfile,
      },
    });
  } catch (error: any) {
    console.error('[LIVE WRAPS GET ERROR]:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}