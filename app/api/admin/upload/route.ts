import { NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import crypto from 'crypto';
import { requireModerator } from '@/lib/admin';
import { detectMediaType } from '@/lib/moderation';

export const dynamic = 'force-dynamic';

// Lazy S3 client — same pattern as the user upload route.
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

// Netlify 6 MB request payload (base64 ≈ +30%) → 4 MB binary cap.
// Admin banners are expected to be compressed client-side too (or under 4MB already).
const MAX_ADMIN_FILE_SIZE = 4 * 1024 * 1024; // 4MB

// Image + video magic-byte types we accept for banners.
const ALLOWED_DETECTED = ['jpeg', 'png', 'webp', 'mp4', 'webm'] as const;

export async function POST(request: Request) {
  try {
    // 1. Admin / moderator only — no rate limit (trusted role)
    const ctx = await requireModerator();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided in request' }, { status: 400 });
    }

    // 2. Size safety guard — Netlify function payload limit
    if (file.size > MAX_ADMIN_FILE_SIZE) {
      return NextResponse.json(
        { success: false, error: 'File is too large. Maximum size is 4MB.' },
        { status: 400 }
      );
    }

    // 3. Magic-byte type check — verify real content (not just the client-supplied MIME)
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const detected = detectMediaType(buffer);

    if (!ALLOWED_DETECTED.includes(detected as (typeof ALLOWED_DETECTED)[number])) {
      return NextResponse.json(
        { success: false, error: 'Invalid file type. Only JPG, PNG, WebP, MP4, and WebM are allowed.' },
        { status: 400 }
      );
    }

    // 4. Reject mismatched MIME
    const isDetectedImage = detected === 'jpeg' || detected === 'png' || detected === 'webp';
    const isDetectedVideo = detected === 'mp4' || detected === 'webm';
    const claimsImage = file.type.startsWith('image/');
    const claimsVideo = file.type.startsWith('video/');

    if (claimsImage && !isDetectedImage) {
      return NextResponse.json({ success: false, error: 'File content does not match its image type.' }, { status: 400 });
    }
    if (claimsVideo && !isDetectedVideo) {
      return NextResponse.json({ success: false, error: 'File content does not match its video type.' }, { status: 400 });
    }

    const bucket = process.env.R2_BUCKET_NAME;
    const publicBase = process.env.R2_PUBLIC_URL;
    if (!bucket || !publicBase) {
      throw new Error('R2 storage is not configured (missing R2_BUCKET_NAME / R2_PUBLIC_URL).');
    }

    // 5. Safe filename
    const safeOriginalName = file.name.replace(/\s/g, '_').replace(/[^a-zA-Z0-9._-]/g, '');
    const uniqueFileName = `admin-${crypto.randomBytes(16).toString('hex')}-${safeOriginalName}`;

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
      console.log(`[ADMIN R2 UPLOAD SUCCESS]: ${publicUrl} (${detected}, ${file.size} bytes, by ${ctx.profile.username})`);
    }

    return NextResponse.json({
      success: true,
      url: publicUrl,
      detectedType: detected,
    });

  } catch (error: any) {
    console.error('[ADMIN R2 UPLOAD FATAL ERROR]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}