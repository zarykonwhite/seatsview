import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Review from '@/models/Review';
import Comment from '@/models/Comment';
import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { createClient } from '@/lib/supabase/server';
import { getUsernameForUser } from '@/lib/profile';

export const dynamic = 'force-dynamic';

const MAX_VIDEO_DURATION_SECONDS = 15;

// #27 — lazy S3 client: read env + construct on first use, not at module load.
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

// 🚨 UPDATED POST: Create a new review with Auth
export async function POST(request: Request) {
  try {
    // 1. Authenticate the user
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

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

    // Server-side video duration validation (client sends videoDurations: number[])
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

    if (process.env.NODE_ENV === 'development') {
      console.log(`[DB SAVING]: Review for ${body.eventName}`);
    }

    // 2. Get the username from the Profile (creates profile if missing)
    const username = await getUsernameForUser(user);

    // 3. Create the review with an explicit field allow-list (never spread raw body)
    const newReview = await Review.create({
      venueId: body.venueId,
      eventName: body.eventName,
      section: body.section,
      row: body.row,
      seat: body.seat,
      rating: body.rating,
      reviewText: body.reviewText,
      mediaUrls: Array.isArray(body.mediaUrls) ? body.mediaUrls : [],
      userId: user.id,
      username,
    });

    if (process.env.NODE_ENV === 'development') {
      console.log(`[DB SUCCESS]: ${newReview._id} by ${newReview.username}`);
    }

    return NextResponse.json({ success: true, data: newReview }, { status: 201 });
  } catch (error: any) {
    console.error("[DB FATAL ERROR]:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// 🚨 UPDATED DELETE: Auth + Owner check + Delete comments + Media from R2
export async function DELETE(request: Request) {
  try {
    // 1. Authenticate the user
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

    // 2. Find the review
    const review = await Review.findById(id);

    if (!review) {
      return NextResponse.json({ success: false, error: 'Review not found' }, { status: 404 });
    }

    // 3. Check ownership
    if (review.userId !== user.id) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    // 4. Delete all associated media files from Cloudflare R2
    if (review.mediaUrls && review.mediaUrls.length > 0) {
      const baseUrl = process.env.R2_PUBLIC_URL || '';
      const bucket = process.env.R2_BUCKET_NAME;

      if (bucket && baseUrl) {
        const s3 = getS3Client();
        for (const fullUrl of review.mediaUrls) {
          try {
            const fileName = fullUrl.replace(`${baseUrl}/`, '');

            if (fileName && fileName !== fullUrl) {
              const command = new DeleteObjectCommand({
                Bucket: bucket,
                Key: fileName,
              });
              await s3.send(command);

              if (process.env.NODE_ENV === 'development') {
                console.log(`[R2 DELETED]: ${fileName}`);
              }
            }
          } catch (r2Error) {
            console.error(`Failed to delete R2 file: ${fullUrl}`, r2Error);
          }
        }
      }
    }

    // 5. Delete all comments for this review
    await Comment.deleteMany({ reviewId: id });

    // 6. Delete the review from MongoDB
    await Review.findByIdAndDelete(id);

    return NextResponse.json({ success: true, message: 'Review and media deleted successfully' });
  } catch (error: any) {
    console.error("[DB DELETE ERROR]:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}