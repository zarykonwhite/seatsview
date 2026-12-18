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
  },
  { 
    timestamps: true, // 🚨 This ensures createdAt and updatedAt are ALWAYS set
    strict: false 
  }
);

if (mongoose.models.Review) {
  delete mongoose.models.Review;
}

const Review = mongoose.model('Review', ReviewSchema);

export default Review;