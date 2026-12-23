import mongoose from 'mongoose';

const CommentSchema = new mongoose.Schema(
  {
    reviewId: { type: String, required: true },
    parentId: { type: String, default: null },
    username: { type: String, default: 'Anonymous' },
    userId: { type: String, default: null },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

// Indexes
CommentSchema.index({ reviewId: 1, createdAt: -1 });
CommentSchema.index({ parentId: 1 });
CommentSchema.index({ userId: 1 });

const Comment = mongoose.models.Comment || mongoose.model('Comment', CommentSchema);

export default Comment;