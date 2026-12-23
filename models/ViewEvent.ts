import mongoose from 'mongoose';

const ViewEventSchema = new mongoose.Schema(
  {
    venueId: { type: String, required: true },
    ipHash: { type: String, required: true },
    // Analytics fields (#admin analytics)
    path: { type: String, default: null },
    country: { type: String, default: null },
    device: { type: String, enum: ['mobile', 'tablet', 'desktop', 'bot', 'unknown'], default: 'unknown' },
    userId: { type: String, default: null },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

// Existing 48-hour count queries
ViewEventSchema.index({ venueId: 1, createdAt: 1 });

// Analytics indexes
ViewEventSchema.index({ path: 1, createdAt: 1 });
ViewEventSchema.index({ country: 1, createdAt: 1 });
ViewEventSchema.index({ device: 1, createdAt: 1 });
ViewEventSchema.index({ userId: 1, createdAt: 1 });

// Auto-delete events older than 48 hours (TTL index)
ViewEventSchema.add({
  expiresAt: { type: Date, default: () => new Date(Date.now() + 48 * 60 * 60 * 1000) },
});
ViewEventSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const ViewEvent = mongoose.models.ViewEvent || mongoose.model('ViewEvent', ViewEventSchema);

export default ViewEvent;