// import { NextResponse } from 'next/server';
// import connectToDatabase from '@/lib/mongodb';
// import Review from '@/models/Review';
// import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3'; // 🚨 Import S3 Deletion

// export const dynamic = 'force-dynamic';

// // Initialize the S3 client for R2
// const s3Client = new S3Client({
//   region: 'auto',
//   endpoint: process.env.R2_ENDPOINT,
//   credentials: {
//     accessKeyId: process.env.R2_ACCESS_KEY_ID!,
//     secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
//   },
// });

// // POST: Create a new review
// export async function POST(request: Request) {
//   try {
//     await connectToDatabase();
//     const body = await request.json();

//     if (!body.venueId || !body.eventName || !body.section || !body.row || !body.seat) {
//       return NextResponse.json({ success: false, error: 'Missing required fields.' }, { status: 400 });
//     }

//     if (body.mediaUrls && !Array.isArray(body.mediaUrls)) {
//       return NextResponse.json({ success: false, error: 'mediaUrls must be an array.' }, { status: 400 });
//     }

//     if (process.env.NODE_ENV === 'development') {
//       console.log(`[DB SAVING]: Review for ${body.eventName}`);
//     }

//     const newReview = await Review.create(body);

//     if (process.env.NODE_ENV === 'development') {
//       console.log(`[DB SUCCESS]: ${newReview._id}`);
//     }

//     return NextResponse.json({ success: true, data: newReview }, { status: 201 });
//   } catch (error: any) {
//     console.error("[DB FATAL ERROR]:", error);
//     return NextResponse.json({ success: false, error: error.message }, { status: 500 });
//   }
// }

// // 🚨 UPDATED: DELETE a review AND its media from R2 🚨
// export async function DELETE(request: Request) {
//   try {
//     await connectToDatabase();
//     const { searchParams } = new URL(request.url);
//     const id = searchParams.get('id');

//     if (!id) {
//       return NextResponse.json({ success: false, error: 'Review ID is required' }, { status: 400 });
//     }

//     // 1. Find the review first so we can get the media URLs
//     const review = await Review.findById(id);

//     if (!review) {
//       return NextResponse.json({ success: false, error: 'Review not found' }, { status: 404 });
//     }

//     // 2. Delete all associated media files from Cloudflare R2
//     if (review.mediaUrls && review.mediaUrls.length > 0) {
//       const baseUrl = process.env.R2_PUBLIC_URL || '';
      
//       for (const fullUrl of review.mediaUrls) {
//         try {
//           // Extract the filename from the full URL
//           // e.g., "https://pub-...r2.dev/abc123-image.jpg" -> "abc123-image.jpg"
//           const fileName = fullUrl.replace(`${baseUrl}/`, '');
          
//           if (fileName && fileName !== fullUrl) {
//             const command = new DeleteObjectCommand({
//               Bucket: process.env.R2_BUCKET_NAME,
//               Key: fileName,
//             });
//             await s3Client.send(command);
            
//             if (process.env.NODE_ENV === 'development') {
//               console.log(`[R2 DELETED]: ${fileName}`);
//             }
//           }
//         } catch (r2Error) {
//           console.error(`Failed to delete R2 file: ${fullUrl}`, r2Error);
//           // We continue even if one file fails, so the DB record still gets deleted
//         }
//       }
//     }

//     // 3. Delete the review from MongoDB
//     await Review.findByIdAndDelete(id);

//     return NextResponse.json({ success: true, message: 'Review and media deleted successfully' });
//   } catch (error: any) {
//     console.error("[DB DELETE ERROR]:", error);
//     return NextResponse.json({ success: false, error: error.message }, { status: 500 });
//   }
// }
import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Review from '@/models/Review';
import { S3Client, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// Initialize the S3 client for R2
const s3Client = new S3Client({
  region: 'auto',
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID!,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
  },
});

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

    if (body.mediaUrls && !Array.isArray(body.mediaUrls)) {
      return NextResponse.json({ success: false, error: 'mediaUrls must be an array.' }, { status: 400 });
    }

    if (process.env.NODE_ENV === 'development') {
      console.log(`[DB SAVING]: Review for ${body.eventName}`);
    }

    // 2. Create the review with the user's ID and real name
    const newReview = await Review.create({
      ...body,
      userId: user.id,
      username: user.user_metadata?.full_name || user.email?.split('@')[0] || 'Anonymous',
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

// 🚨 UNCHANGED DELETE: Delete a review AND its media from R2
export async function DELETE(request: Request) {
  try {
    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Review ID is required' }, { status: 400 });
    }

    // 1. Find the review first so we can get the media URLs
    const review = await Review.findById(id);

    if (!review) {
      return NextResponse.json({ success: false, error: 'Review not found' }, { status: 404 });
    }

    // 2. Delete all associated media files from Cloudflare R2
    if (review.mediaUrls && review.mediaUrls.length > 0) {
      const baseUrl = process.env.R2_PUBLIC_URL || '';
      
      for (const fullUrl of review.mediaUrls) {
        try {
          const fileName = fullUrl.replace(`${baseUrl}/`, '');
          
          if (fileName && fileName !== fullUrl) {
            const command = new DeleteObjectCommand({
              Bucket: process.env.R2_BUCKET_NAME,
              Key: fileName,
            });
            await s3Client.send(command);
            
            if (process.env.NODE_ENV === 'development') {
              console.log(`[R2 DELETED]: ${fileName}`);
            }
          }
        } catch (r2Error) {
          console.error(`Failed to delete R2 file: ${fullUrl}`, r2Error);
        }
      }
    }

    // 3. Delete the review from MongoDB
    await Review.findByIdAndDelete(id);

    return NextResponse.json({ success: true, message: 'Review and media deleted successfully' });
  } catch (error: any) {
    console.error("[DB DELETE ERROR]:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}