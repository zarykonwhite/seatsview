import mongoose from 'mongoose';

const ReviewSchema = new mongoose.Schema(
  {
    venueId: { type: String, required: true },
    eventName: { type: String, required: true },
    section: { type: String, required: true },
    row: { type: String, required: true },
    seat: { type: String, required: true },
    rating: { type: Number, required: true },
    reviewText: { type: String, required: true },
    mediaUrls: { type: [String], default: [] },
    likes: { type: Number, default: 0 },
    comments: { type: Number, default: 0 },
    username: { type: String, default: 'Anonymous' }, 
    userId: { type: String, default: null },
    likedBy: { type: [String], default: [] },
    bookmarkedBy: { type: [String], default: [] },

    // Moderation
    moderationStatus: {
      type: String,
      enum: ['approved', 'flagged', 'pending', 'rejected'],
      default: 'pending',
      index: true,
    },
    moderationFlags: { type: [String], default: [] },   // which checks flagged it
    moderationNotes: { type: String, default: '' },    // admin note

    // Soft delete (IT Rules — 180-day retention)
    deletedAt: { type: Date, default: null },
    deletedBy: { type: String, default: null },
  },
  { timestamps: true }
);

// Indexes
ReviewSchema.index({ venueId: 1, section: 1, row: 1, seat: 1 });
ReviewSchema.index({ userId: 1 });
ReviewSchema.index({ likedBy: 1 });
ReviewSchema.index({ bookmarkedBy: 1 });
ReviewSchema.index({ moderationStatus: 1, createdAt: -1 });   // admin queue
ReviewSchema.index({ deletedAt: 1 });

const Review = mongoose.models.Review || mongoose.model('Review', ReviewSchema);

export default Review;