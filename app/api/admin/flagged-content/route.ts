import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Review from '@/models/Review';
import Comment from '@/models/Comment';
import Report from '@/models/Report';
import { requireModerator } from '@/lib/admin';
import { DeleteObjectCommand } from '@aws-sdk/client-s3';
import { S3Client } from '@aws-sdk/client-s3';

export const dynamic = 'force-dynamic';

let cachedS3: S3Client | null = null;
function getS3Client(): S3Client | null {
  if (cachedS3) return cachedS3;
  const endpoint = process.env.R2_ENDPOINT;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
  if (!endpoint || !accessKeyId || !secretAccessKey) return null;
  cachedS3 = new S3Client({
    region: 'auto',
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
  });
  return cachedS3;
}

/**
 * GET /api/admin/flagged-content
 * Returns:
 *  - flaggedReviews: reviews with moderationStatus 'flagged' | 'pending'
 *  - flaggedComments: comments with moderationStatus 'flagged' | 'pending'
 *  - pendingReports: reports with status 'pending'
 *  - counts: summary
 */
export async function GET() {
  try {
    const ctx = await requireModerator();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    await connectToDatabase();

    const [flaggedReviews, flaggedComments, pendingReports, softDeleted] = await Promise.all([
      Review.find({ moderationStatus: { $in: ['flagged', 'pending'] } })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      Comment.find({ moderationStatus: { $in: ['flagged', 'pending'] } })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      Report.find({ status: 'pending' })
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      Review.countDocuments({ deletedAt: { $ne: null } }),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        flaggedReviews,
        flaggedComments,
        pendingReports,
        counts: {
          flaggedReviews: flaggedReviews.length,
          flaggedComments: flaggedComments.length,
          pendingReports: pendingReports.length,
          softDeleted,
        },
      },
    });
  } catch (error: any) {
    console.error('[ADMIN FLAGGED GET ERROR]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/flagged-content
 * Body: { targetType: 'review'|'comment', targetId: string, action: 'approve'|'reject'|'dismiss', notes?: string }
 *  - approve → moderationStatus 'approved'
 *  - reject  → moderationStatus 'rejected' + soft delete (deletedAt)
 *  - dismiss → for reports only (mark report as dismissed, no content change)
 */
export async function PATCH(request: Request) {
  try {
    const ctx = await requireModerator();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    await connectToDatabase();
    const body = await request.json();

    if (!body.targetType || !body.targetId || !body.action) {
      return NextResponse.json(
        { success: false, error: 'targetType, targetId and action are required' },
        { status: 400 }
      );
    }

    const { targetType, targetId, action } = body;

    // Handle report dismissal
    if (targetType === 'report') {
      if (action === 'dismiss') {
        await Report.findByIdAndUpdate(targetId, {
          status: 'dismissed',
          resolvedBy: ctx.user.id,
          resolvedAt: new Date(),
        });
        return NextResponse.json({ success: true });
      }
      return NextResponse.json({ success: false, error: 'Invalid action for report' }, { status: 400 });
    }

    const Model = targetType === 'review' ? Review : targetType === 'comment' ? Comment : null;
    if (!Model) {
      return NextResponse.json({ success: false, error: 'Invalid targetType' }, { status: 400 });
    }

    const doc: any = await Model.findById(targetId);
    if (!doc) {
      return NextResponse.json({ success: false, error: 'Target not found' }, { status: 404 });
    }

    if (action === 'approve') {
      doc.moderationStatus = 'approved';
      if (body.notes) doc.moderationNotes = String(body.notes).slice(0, 1000);
      await doc.save();
      return NextResponse.json({ success: true, data: { moderationStatus: 'approved' } });
    }

    if (action === 'reject') {
      doc.moderationStatus = 'rejected';
      doc.deletedAt = new Date();
      doc.deletedBy = ctx.user.id;
      if (body.notes) doc.moderationNotes = String(body.notes).slice(0, 1000);

      // Delete media from R2 for rejected reviews
      if (targetType === 'review' && Array.isArray(doc.mediaUrls) && doc.mediaUrls.length > 0) {
        const baseUrl = process.env.R2_PUBLIC_URL || '';
        const bucket = process.env.R2_BUCKET_NAME;
        const s3 = getS3Client();
        if (bucket && baseUrl && s3) {
          for (const fullUrl of doc.mediaUrls) {
            try {
              const fileName = fullUrl.replace(`${baseUrl}/`, '');
              if (fileName && fileName !== fullUrl) {
                await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: fileName }));
              }
            } catch (r2Error) {
              console.error(`[R2 DELETE] failed for ${fullUrl}:`, r2Error);
            }
          }
        }
      }

      await doc.save();

      // Mark associated reports resolved
      await Report.updateMany(
        { targetType, targetId, status: 'pending' },
        { $set: { status: 'resolved', resolvedBy: ctx.user.id, resolvedAt: new Date() } }
      );

      return NextResponse.json({ success: true, data: { moderationStatus: 'rejected' } });
    }

    return NextResponse.json({ success: false, error: 'Invalid action' }, { status: 400 });
  } catch (error: any) {
    console.error('[ADMIN FLAGGED PATCH ERROR]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}