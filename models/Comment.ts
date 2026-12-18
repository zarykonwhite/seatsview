import mongoose from 'mongoose';

const CommentSchema = new mongoose.Schema(
  {
    reviewId: { type: String, required: true },
    parentId: { type: String, default: null },
    username: { type: String, default: 'Anonymous' },
    text: { type: String, required: true },
    likes: { type: Number, default: 0 },
  },
  { timestamps: true }
);

if (mongoose.models.Comment) {
  mongoose.deleteModel('Comment');
}

const Comment = mongoose.model('Comment', CommentSchema);

export default Comment;