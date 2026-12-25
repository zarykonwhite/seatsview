import mongoose from 'mongoose';

const CommentSchema = new mongoose.Schema(
  {
    reviewId: { type: String, required: true },
    parentId: { type: String, default: null },
    username: { type: String, default: 'Anonymous' },
    userId: { type: String, default: null },
    text: { type: String, required: true },

    // Moderation
    moderationStatus: {
      type: String,
      enum: ['approved', 'flagged', 'pending', 'rejected'],
      default: 'pending',
      index: true,
    },
    moderationFlags: { type: [String], default: [] },
    moderationNotes: { type: String, default: '' },

    // Soft delete (IT Rules — 180-day retention)
    deletedAt: { type: Date, default: null },
    deletedBy: { type: String, default: null },
  },
  { timestamps: true }
);

// Indexes
CommentSchema.index({ reviewId: 1, createdAt: -1 });
CommentSchema.index({ parentId: 1 });
CommentSchema.index({ userId: 1 });
CommentSchema.index({ moderationStatus: 1, createdAt: -1 });   // admin queue
CommentSchema.index({ deletedAt: 1 });

const Comment = mongoose.models.Comment || mongoose.model('Comment', CommentSchema);

export default Comment;