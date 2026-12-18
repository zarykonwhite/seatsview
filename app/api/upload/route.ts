// import { NextResponse } from 'next/server';
// import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
// import crypto from 'crypto';

// export const dynamic = 'force-dynamic';

// const s3Client = new S3Client({
//   region: 'auto',
//   endpoint: process.env.R2_ENDPOINT,
//   credentials: {
//     accessKeyId: process.env.R2_ACCESS_KEY_ID!,
//     secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
//   },
// });

// export async function POST(request: Request) {
//   try {
//     const formData = await request.formData();
//     const file = formData.get('file') as File | null;

//     if (!file) {
//       return NextResponse.json({ success: false, error: 'No file provided in request' }, { status: 400 });
//     }

//     const bytes = await file.arrayBuffer();
//     const buffer = Buffer.from(bytes);

//     const uniqueFileName = `${crypto.randomBytes(16).toString('hex')}-${file.name.replace(/\s/g, '_')}`;

//     const command = new PutObjectCommand({
//       Bucket: process.env.R2_BUCKET_NAME,
//       Key: uniqueFileName,
//       Body: buffer,
//       ContentType: file.type,
//     });

//     await s3Client.send(command);

//     const publicUrl = `${process.env.R2_PUBLIC_URL}/${uniqueFileName}`;
    
//     // 🚨 AGGRESSIVE LOGGING
//     console.log(`[R2 UPLOAD SUCCESS]: ${publicUrl}`);

//     return NextResponse.json({ success: true, url: publicUrl });

//   } catch (error: any) {
//     console.error("[R2 UPLOAD FATAL ERROR]:", error);
//     return NextResponse.json({ success: false, error: error.message }, { status: 500 });
//   }
// }

import { NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import crypto from 'crypto';

export const dynamic = 'force-dynamic';

const s3Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

export async function POST(request: Request) {
  try {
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

    const MAX_IMAGE_SIZE = 3 * 1024 * 1024; 
    const MAX_VIDEO_SIZE = 7 * 1024 * 1024; 

    if (isImage && file.size > MAX_IMAGE_SIZE) {
      return NextResponse.json({ success: false, error: 'Image is too large. Maximum size is 3MB.' }, { status: 400 });
    }

    if (isVideo && file.size > MAX_VIDEO_SIZE) {
      return NextResponse.json({ success: false, error: 'Video is too large. Maximum size is 7MB.' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const safeOriginalName = file.name.replace(/\s/g, '_').replace(/[^a-zA-Z0-9._-]/g, '');
    const uniqueFileName = `${crypto.randomBytes(16).toString('hex')}-${safeOriginalName}`;

    const command = new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: uniqueFileName,
      Body: buffer,
      ContentType: file.type,
      ContentDisposition: isImage || isVideo ? 'inline' : 'attachment', 
    });

    await s3Client.send(command);

    const publicUrl = `${process.env.R2_PUBLIC_URL}/${uniqueFileName}`;
    
    // 🚨 FIXED: Wrapped in development check
    if (process.env.NODE_ENV === 'development') {
      console.log(`[R2 UPLOAD SUCCESS]: ${publicUrl}`);
    }

    return NextResponse.json({ success: true, url: publicUrl });

  } catch (error: any) {
    console.error("[R2 UPLOAD FATAL ERROR]:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}