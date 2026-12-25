import mongoose from 'mongoose';

export type ReportTargetType = 'review' | 'comment' | 'user';
export type ReportReason =
  | 'spam'
  | 'harassment'
  | 'hate_speech'
  | 'sexual_content'
  | 'violence'
  | 'copyright'
  | 'personal_info'
  | 'other';
export type ReportStatus = 'pending' | 'resolved' | 'dismissed';

const ReportSchema = new mongoose.Schema(
  {
    targetType: {
      type: String,
      enum: ['review', 'comment', 'user'],
      required: true,
      index: true,
    },
    targetId: { type: String, required: true, index: true },
    reportedBy: { type: String, required: true, index: true },   // Supabase userId
    reportedByName: { type: String, default: 'Anonymous' },
    reason: {
      type: String,
      enum: ['spam', 'harassment', 'hate_speech', 'sexual_content', 'violence', 'copyright', 'personal_info', 'other'],
      required: true,
    },
    details: { type: String, default: '', maxlength: 1000 },
    status: {
      type: String,
      enum: ['pending', 'resolved', 'dismissed'],
      default: 'pending',
      index: true,
    },
    resolvedBy: { type: String, default: null },
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

// One report per user per target — prevents report-spam on the same item
ReportSchema.index({ targetType: 1, targetId: 1, reportedBy: 1 }, { unique: true });

// Fast admin queue query
ReportSchema.index({ status: 1, createdAt: -1 });

const Report = mongoose.models.Report || mongoose.model('Report', ReportSchema);

export default Report;