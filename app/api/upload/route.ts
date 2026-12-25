import { NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import crypto from 'crypto';
import { createClient } from '@/lib/supabase/server';
import { enforceRateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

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

const MAX_IMAGE_SIZE = 3 * 1024 * 1024;   // 3MB
const MAX_VIDEO_SIZE = 7 * 1024 * 1024;   // 7MB — duration (15s) is checked client-side

export async function POST(request: Request) {
  try {
    // 1. Auth gate — only logged-in users can upload
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    // Rate limit — 10 uploads/hour per user
    const limited = await enforceRateLimit('uploadPresign', user.id);
    if (limited) return limited;

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided in request' }, { status: 400 });
    }

    const allowedImageTypes = ['image/jpeg', 'image/png'];
    const allowedVideoTypes = ['video/mp4', 'video/quicktime'];
    
    const isImage = allowedImageTypes.includes(file.type);
    const isVideo = allowedVideoTypes.includes(file.type);

    if (!isImage && !isVideo) {
      return NextResponse.json({ 
        success: false, 
        error: 'Invalid file type. Only JPG, PNG, MP4, and MOV are allowed.' 
      }, { status: 400 });
    }

    if (isImage && file.size > MAX_IMAGE_SIZE) {
      return NextResponse.json({ success: false, error: 'Image is too large. Maximum size is 3MB.' }, { status: 400 });
    }

    if (isVideo && file.size > MAX_VIDEO_SIZE) {
      return NextResponse.json({ success: false, error: 'Video is too large. Maximum size is 7MB.' }, { status: 400 });
    }

    const bucket = process.env.R2_BUCKET_NAME;
    const publicBase = process.env.R2_PUBLIC_URL;
    if (!bucket || !publicBase) {
      throw new Error('R2 storage is not configured (missing R2_BUCKET_NAME / R2_PUBLIC_URL).');
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const safeOriginalName = file.name.replace(/\s/g, '_').replace(/[^a-zA-Z0-9._-]/g, '');
    const uniqueFileName = `${crypto.randomBytes(16).toString('hex')}-${safeOriginalName}`;

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: uniqueFileName,
      Body: buffer,
      ContentType: file.type,
      ContentDisposition: 'inline',
    });

    await getS3Client().send(command);

    const publicUrl = `${publicBase}/${uniqueFileName}`;
    
    if (process.env.NODE_ENV === 'development') {
      console.log(`[R2 UPLOAD SUCCESS]: ${publicUrl}`);
    }

    return NextResponse.json({ success: true, url: publicUrl });

  } catch (error: any) {
    console.error("[R2 UPLOAD FATAL ERROR]:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}