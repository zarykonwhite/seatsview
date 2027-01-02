import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Review from '@/models/Review';
import Comment from '@/models/Comment';
import Profile from '@/models/Profile';
import LiveWrap from '@/models/LiveWrap';
import SiteContent from '@/models/SiteContent';
import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { createClient } from '@/lib/supabase/server';
import { getUsernameForUser } from '@/lib/profile';
import {
  moderateText,
  moderateImage,
  moderateVideo,
  decideVideoVerdict,
} from '@/lib/moderation';
import { enforceRateLimit } from '@/lib/rate-limit';
import {
  awardReviewBands,
  levelFromBands,
  levelProgress,
  computeNationalRank,
} from '@/lib/bands';

export const dynamic = 'force-dynamic';

const MAX_VIDEO_DURATION_SECONDS = 15;

let cachedS3: S3Client | null = null;

function getS3Client(): S3Client {
  if (cachedS3) return cachedS3;

  const endpoint = process.env.R2_ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!endpoint || !accessKeyId || !secretAccessKey) {
    throw new Error('R2 storage is not configured (missing R2_ENDPOINT / R2_ACCESS_KEY_ID / R2_SECRET_ACCESS_KEY).');
  }

  cachedS3 = new S3Client({
    region: 'auto',
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  });

  return cachedS3;
}

function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|ogg|mov|m4v)$/i.test(url);
}

/** Haversine distance in meters. */
function haversineMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

/** Local date-time (date, HH:mm, tz) → UTC ms. */
function zonedTimeToUtc(date: string, time: string, timeZone: string): number {
  try {
    const [y, m, d] = date.split('-').map(Number);
    const [hh, mm] = time.split(':').map(Number);
    const guess = Date.UTC(y, m - 1, d, hh, mm, 0, 0);
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
    });
    const parts = fmt.formatToParts(new Date(guess));
    const get = (t: string) => parts.find((p) => p.type === t)?.value || '0';
    const zonedGuess = Date.UTC(
      Number(get('year')), Number(get('month')) - 1, Number(get('day')),
      Number(get('hour')) % 24, Number(get('minute')), 0, 0
    );
    return guess + (guess - zonedGuess);
  } catch {
    return NaN;
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    // Rate limit — 5 reviews/hour per user
    const limited = await enforceRateLimit('reviewCreate', user.id);
    if (limited) return limited;

    await connectToDatabase();
    const body = await request.json();

    if (!body.venueId || !body.eventName || !body.section || !body.row || !body.seat) {
      return NextResponse.json({ success: false, error: 'Missing required fields.' }, { status: 400 });
    }

    if (!body.rating || typeof body.rating !== 'number' || body.rating < 1 || body.rating > 5) {
      return NextResponse.json({ success: false, error: 'Rating must be a number between 1 and 5.' }, { status: 400 });
    }

    if (!body.reviewText || typeof body.reviewText !== 'string') {
      return NextResponse.json({ success: false, error: 'Review text is required.' }, { status: 400 });
    }

    if (body.mediaUrls && !Array.isArray(body.mediaUrls)) {
      return NextResponse.json({ success: false, error: 'mediaUrls must be an array.' }, { status: 400 });
    }

    if (body.videoDurations !== undefined) {
      if (!Array.isArray(body.videoDurations)) {
        return NextResponse.json({ success: false, error: 'videoDurations must be an array.' }, { status: 400 });
      }
      for (const d of body.videoDurations) {
        if (typeof d !== 'number' || !isFinite(d) || d > MAX_VIDEO_DURATION_SECONDS) {
          return NextResponse.json(
            { success: false, error: `Video duration exceeds the ${MAX_VIDEO_DURATION_SECONDS} second limit.` },
            { status: 400 }
          );
        }
      }
    }

    // ─── LIVE EVENT VERIFICATION ────────────────────────────────────────────
    // If the client sends lat/lng (live-verification attempt), check them
    // against the venue's active live session. Live Wrap only if:
    //   GPS within radius + inside a date's ±1hr claim window +
    //   camera-only flag + video present.
    let isLiveVerified = false;
    let liveWrapInfo: {
      eventName: string;
      venueName: string;
      venueSlug: string;
      eventDate: string;
      eventLogoUrl?: string;
    } | null = null;

    const lat = typeof body.latitude === 'number' ? body.latitude : NaN;
    const lng = typeof body.longitude === 'number' ? body.longitude : NaN;
    const cameraOnly = body.cameraOnly === true;

    if (isFinite(lat) && isFinite(lng)) {
      const doc: any = await SiteContent.findOne({ key: 'superHero' }).lean();
      const sessions: any[] = Array.isArray(doc?.data) ? doc.data : [];
      const matching = sessions.filter((s: any) => s.venueName === body.venueId);

      const nowMs = Date.now();
      let matched: { session: any; date: any; distance: number } | null = null;

      for (const s of matching) {
        const sLat = Number(s.latitude);
        const sLng = Number(s.longitude);
        const radius = Number(s.radiusMeters) || 500;
        if (!isFinite(sLat) || !isFinite(sLng)) continue;

        const distance = haversineMeters(lat, lng, sLat, sLng);
        if (distance > radius) continue;

        const dates: any[] = Array.isArray(s.dates) ? s.dates : [];
        for (const d of dates) {
          const startMs = zonedTimeToUtc(d.date, d.startTime, s.timezone);
          const endMs = zonedTimeToUtc(d.date, d.endTime, s.timezone);
          if (Number.isNaN(startMs) || Number.isNaN(endMs)) continue;

          const claimStart = startMs - 60 * 60 * 1000;
          const claimEnd = endMs + 60 * 60 * 1000;
          if (nowMs >= claimStart && nowMs <= claimEnd) {
            matched = { session: s, date: d, distance };
            break;
          }
        }
        if (matched) break;
      }

      if (matched && cameraOnly) {
        // Enforce: video is mandatory for a live review
        const hasVideo = (Array.isArray(body.mediaUrls) ? body.mediaUrls : []).some((u: string) =>
          isVideoUrl(u)
        );
        if (hasVideo) {
          isLiveVerified = true;
          liveWrapInfo = {
            eventName: matched.session.eventName,
            venueName: matched.session.venueName,
            venueSlug: matched.session.venueSlug || '',
            eventDate: matched.date.date,
            eventLogoUrl: matched.session.eventLogoUrl || undefined,
          };
        }
      }
    }

    // ─── MODERATION ─────────────────────────────────────────────────────────
    const moderationFlags: string[] = [];
    let verdict: 'approved' | 'flagged' | 'rejected' | 'pending' = 'approved';

    const textResult = await moderateText(body.reviewText);
    if (textResult.flags.length > 0) {
      moderationFlags.push(...textResult.flags);
      verdict = 'flagged';
    }
    if (textResult.failed) {
      verdict = 'flagged';
    }

    const mediaUrls: string[] = Array.isArray(body.mediaUrls) ? body.mediaUrls : [];
    const r2Base = process.env.R2_PUBLIC_URL;
    if (mediaUrls.some((u) => typeof u !== 'string' || !r2Base || !u.startsWith(`${r2Base}/`))) {
      return NextResponse.json({ success: false, error: 'Invalid media URL.' }, { status: 400 });
    }

    const imageUrls = mediaUrls.filter((u) => !isVideoUrl(u));
    for (const imgUrl of imageUrls) {
      const imgResult = await moderateImage(imgUrl);
      if (imgResult.flags.length > 0) {
        moderationFlags.push(...imgResult.flags);
        verdict = 'flagged';
      }
      if (imgResult.failed) verdict = 'flagged';
    }

    const videoUrls = mediaUrls.filter((u) => isVideoUrl(u));
    for (const videoUrl of videoUrls) {
      try {
        const videoRes = await fetch(videoUrl);
        if (videoRes.ok) {
          const buf = Buffer.from(await videoRes.arrayBuffer());
          const contentType = videoRes.headers.get('content-type') || 'video/mp4';
          const videoResult = await moderateVideo(buf, contentType);

          if (videoResult.failed) {
            moderationFlags.push('clef-omni:error');
            verdict = 'flagged';
          } else {
            const decided = decideVideoVerdict(videoResult.scores);
            if (decided.verdict === 'rejected') {
              verdict = 'rejected';
              moderationFlags.push(...decided.flags);
            } else if (decided.verdict === 'flagged') {
              if (verdict !== 'rejected') verdict = 'flagged';
              moderationFlags.push(...decided.flags);
            }
          }
        } else {
          moderationFlags.push('video:download_failed');
          verdict = 'flagged';
        }
      } catch (err) {
        console.error('[VIDEO MODERATION ERROR]:', err);
        moderationFlags.push('video:error');
        verdict = 'flagged';
      }
    }

    if (verdict === 'rejected') {
      return NextResponse.json(
        { success: false, error: 'This content was rejected by moderation.', flags: moderationFlags },
        { status: 422 }
      );
    }

    // Get username from Profile
    const username = await getUsernameForUser(user);

    // Create the review
    const newReview = await Review.create({
      venueId: body.venueId,
      eventName: body.eventName,
      section: body.section,
      row: body.row,
      seat: body.seat,
      rating: body.rating,
      reviewText: body.reviewText,
      mediaUrls,
      userId: user.id,
      username,
      moderationStatus: verdict,
      moderationFlags,
    });

    // ─── BAND AWARD ─────────────────────────────────────────────────────────
    let bandResult: any = null;
    try {
      bandResult = await awardReviewBands({
        userId: user.id,
        isLiveVerified,
      });
    } catch (bandErr) {
      console.error('[BAND AWARD ERROR]:', bandErr);
    }

    // ─── LIVE WRAP CREATION ─────────────────────────────────────────────────
    let liveWrap: any = null;
    if (isLiveVerified && liveWrapInfo) {
      try {
        // Ensure the LiveWrap has a venueSlug (look up Venue if session didn't carry it)
        let venueSlug = liveWrapInfo.venueSlug;
        if (!venueSlug) {
          const Venue = (await import('@/models/Venue')).default;
          const v: any = await Venue.findOne({ name: body.venueId }).select('slug').lean();
          venueSlug = v?.slug || '';
        }

        // One Live Wrap per user per event date — unique index enforces
        liveWrap = await LiveWrap.create({
          userId: user.id,
          username,
          reviewId: String(newReview._id),
          eventName: liveWrapInfo.eventName,
          venueName: liveWrapInfo.venueName,
          venueSlug,
          eventLogoUrl: liveWrapInfo.eventLogoUrl || null,
          eventDate: liveWrapInfo.eventDate,
          streak: bandResult?.streak || 0,
          bandsAwarded: bandResult?.awarded || 0,
          totalBands: bandResult?.totalBands || 0,
          level: bandResult?.level || 0,
          levelProgress: bandResult?.progress || 0,
          nationalRank: bandResult?.nationalRank || 0,
        });
      } catch (wrapErr: any) {
        if (wrapErr?.code === 11000) {
          // Already earned a Live Wrap for this date — ignore, not an error
          console.log('[LIVE WRAP] duplicate for date — skipped');
        } else {
          console.error('[LIVE WRAP ERROR]:', wrapErr);
        }
      }
    }

    if (process.env.NODE_ENV === 'development') {
      console.log(`[DB SUCCESS]: ${newReview._id} by ${newReview.username} (${verdict}) live=${isLiveVerified}`);
    }

    return NextResponse.json(
      {
        success: true,
        data: newReview,
        liveVerified: isLiveVerified,
        liveWrap: liveWrap ? { id: String(liveWrap._id) } : null,
        bands: bandResult,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("[DB FATAL ERROR]:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 🚨 DELETE: Auth + Owner check + soft delete (180-day retention per IT Rules)
export async function DELETE(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Review ID is required' }, { status: 400 });
    }

    const review = await Review.findById(id);

    if (!review) {
      return NextResponse.json({ success: false, error: 'Review not found' }, { status: 404 });
    }

    if (review.userId !== user.id) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    review.deletedAt = new Date();
    review.deletedBy = user.id;
    review.moderationStatus = 'rejected';
    await review.save();

    await Comment.deleteMany({ reviewId: id });

    // Also delete any LiveWrap tied to this review
    try {
      await LiveWrap.deleteMany({ reviewId: id });
    } catch (wrapErr) {
      console.error('[LIVE WRAP DELETE ERROR]:', wrapErr);
    }

    if (review.mediaUrls && review.mediaUrls.length > 0) {
      const baseUrl = process.env.R2_PUBLIC_URL || '';
      const bucket = process.env.R2_BUCKET_NAME;

      if (bucket && baseUrl) {
        try {
          const s3 = getS3Client();
          for (const fullUrl of review.mediaUrls) {
            try {
              const fileName = fullUrl.replace(`${baseUrl}/`, '');
              if (fileName && fileName !== fullUrl) {
                await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: fileName }));
              }
            } catch (r2Error) {
              console.error(`Failed to delete R2 file: ${fullUrl}`, r2Error);
            }
          }
        } catch (s3Err) {
          console.error('[S3 init error]', s3Err);
        }
      }
    }

    return NextResponse.json({ success: true, message: 'Review deleted (soft-deleted, retained 180 days per IT Rules)' });
  } catch (error: any) {
    console.error("[DB DELETE ERROR]:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}