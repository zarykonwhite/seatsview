import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Review from '@/models/Review';
import Comment from '@/models/Comment';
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

    // ─── MODERATION ─────────────────────────────────────────────────────────
    const moderationFlags: string[] = [];
    let verdict: 'approved' | 'flagged' | 'rejected' | 'pending' = 'approved';

    // 1. Text moderation
    const textResult = await moderateText(body.reviewText);
    if (textResult.flags.length > 0) {
      moderationFlags.push(...textResult.flags);
      verdict = 'flagged';
    }
    if (textResult.failed) {
      verdict = 'flagged';
    }

    // 2. Media URLs — must all point to our R2 public bucket (SSRF / external content guard)
    const mediaUrls: string[] = Array.isArray(body.mediaUrls) ? body.mediaUrls : [];
    const r2Base = process.env.R2_PUBLIC_URL;
    if (mediaUrls.some((u) => typeof u !== 'string' || !r2Base || !u.startsWith(`${r2Base}/`))) {
      return NextResponse.json({ success: false, error: 'Invalid media URL.' }, { status: 400 });
    }

    // 3. Image moderation (each image)
    const imageUrls = mediaUrls.filter((u) => !isVideoUrl(u));
    for (const imgUrl of imageUrls) {
      const imgResult = await moderateImage(imgUrl);
      if (imgResult.flags.length > 0) {
        moderationFlags.push(...imgResult.flags);
        verdict = 'flagged';
      }
      if (imgResult.failed) verdict = 'flagged';
    }

    // 4. Video moderation (Clef-omni) — download from R2 and send as base64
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

    // Rejected content isn't saved at all
    if (verdict === 'rejected') {
      return NextResponse.json(
        { success: false, error: 'This content was rejected by moderation.', flags: moderationFlags },
        { status: 422 }
      );
    }

    // 2. Get username from Profile
    const username = await getUsernameForUser(user);

    // 3. Create the review with moderation status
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

    if (process.env.NODE_ENV === 'development') {
      console.log(`[DB SUCCESS]: ${newReview._id} by ${newReview.username} (${verdict})`);
    }

    return NextResponse.json({ success: true, data: newReview }, { status: 201 });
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

    // Soft delete — keep the record for 180 days (IT Rules), hide from public
    review.deletedAt = new Date();
    review.deletedBy = user.id;
    review.moderationStatus = 'rejected';
    await review.save();

    // Hard-delete associated comments
    await Comment.deleteMany({ reviewId: id });

    // Delete media from R2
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