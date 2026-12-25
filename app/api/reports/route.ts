import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Report from '@/models/Report';
import Review from '@/models/Review';
import Comment from '@/models/Comment';
import Profile from '@/models/Profile';
import { createClient } from '@/lib/supabase/server';
import { requireModerator } from '@/lib/admin';
import { getOrCreateProfile } from '@/lib/profile';
import { enforceRateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const VALID_REASONS = [
  'spam',
  'harassment',
  'hate_speech',
  'sexual_content',
  'violence',
  'copyright',
  'personal_info',
  'other',
] as const;

/**
 * POST /api/reports — create a report (any logged-in user).
 */
export async function POST(request: Request) {
  try {
    // 1. Auth
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    // Rate limit — 5 reports/hour per user
    const limited = await enforceRateLimit('reportCreate', user.id);
    if (limited) return limited;

    await connectToDatabase();
    const body = await request.json();

    // 2. Validate input
    if (!body.targetType || !body.targetId || !body.reason) {
      return NextResponse.json(
        { success: false, error: 'targetType, targetId and reason are required' },
        { status: 400 }
      );
    }

    if (!['review', 'comment', 'user'].includes(body.targetType)) {
      return NextResponse.json({ success: false, error: 'Invalid targetType' }, { status: 400 });
    }

    if (!VALID_REASONS.includes(body.reason)) {
      return NextResponse.json({ success: false, error: 'Invalid reason' }, { status: 400 });
    }

    // 3. Confirm the target exists
    let targetExists = false;
    if (body.targetType === 'review') {
      targetExists = !!(await Review.exists({ _id: body.targetId }));
    } else if (body.targetType === 'comment') {
      targetExists = !!(await Comment.exists({ _id: body.targetId }));
    } else if (body.targetType === 'user') {
      targetExists = !!(await Profile.exists({ userId: body.targetId }));
    }

    if (!targetExists) {
      return NextResponse.json({ success: false, error: 'Target not found' }, { status: 404 });
    }

    // 4. Prevent self-report
    if (body.targetType === 'user' && body.targetId === user.id) {
      return NextResponse.json({ success: false, error: 'You cannot report yourself' }, { status: 400 });
    }

    // 5. Reporter name from profile
    const profile = await getOrCreateProfile(user);

    // 6. Insert
    try {
      const report = await Report.create({
        targetType: body.targetType,
        targetId: body.targetId,
        reportedBy: user.id,
        reportedByName: profile.username,
        reason: body.reason,
        details: typeof body.details === 'string' ? body.details.slice(0, 1000) : '',
      });

      return NextResponse.json({ success: true, data: { id: report._id } }, { status: 201 });
    } catch (err: any) {
      if (err?.code === 11000) {
        return NextResponse.json(
          { success: false, error: 'You have already reported this' },
          { status: 409 }
        );
      }
      throw err;
    }
  } catch (error: any) {
    console.error('[REPORT POST ERROR]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * GET /api/reports — list reports (moderator only).
 */
export async function GET(request: Request) {
  try {
    const ctx = await requireModerator();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || 'pending';

    if (!['pending', 'resolved', 'dismissed'].includes(status)) {
      return NextResponse.json({ success: false, error: 'Invalid status' }, { status: 400 });
    }

    const reports = await Report.find({ status })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({ success: true, data: reports });
  } catch (error: any) {
    console.error('[REPORT GET ERROR]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}