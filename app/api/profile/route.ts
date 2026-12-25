import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Profile from '@/models/Profile';
import { createClient } from '@/lib/supabase/server';
import { getOrCreateProfile, validateUsername } from '@/lib/profile';
import { enforceRateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

// GET current user's profile (creates it if missing)
export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    const profile = await getOrCreateProfile(user);
    return NextResponse.json({ success: true, data: profile });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// PATCH update username
export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    // Rate limit — 5 profile updates/hour per user
    const limited = await enforceRateLimit('profileUpdate', user.id);
    if (limited) return limited;

    const body = await request.json();
    const username = typeof body.username === 'string' ? body.username.trim() : '';

    const validationError = validateUsername(username);
    if (validationError) {
      return NextResponse.json({ success: false, error: validationError }, { status: 400 });
    }

    await connectToDatabase();
    await getOrCreateProfile(user); // ensure profile exists first

    const usernameLower = username.toLowerCase();

    // Reject if the name belongs to another user
    const clash = await Profile.findOne({
      usernameLower,
      userId: { $ne: user.id },
    }).lean();

    if (clash) {
      return NextResponse.json({ success: false, error: 'Username already taken' }, { status: 409 });
    }

    const updated = await Profile.findOneAndUpdate(
      { userId: user.id },
      { username, usernameLower },
      { new: true }
    ).lean();

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    // Duplicate key (race) → 409
    if (error?.code === 11000) {
      return NextResponse.json({ success: false, error: 'Username already taken' }, { status: 409 });
    }
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}