import mongoose from 'mongoose';

const ViewEventSchema = new mongoose.Schema(
  {
    venueId: { type: String, required: true },
    ipHash: { type: String, required: true },
    dayBucket: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: false }
);

// Dedup: one counted view per (venue, IP, day)
ViewEventSchema.index({ venueId: 1, ipHash: 1, dayBucket: 1 }, { unique: true });

// Fast 48-hour count queries
ViewEventSchema.index({ venueId: 1, createdAt: 1 });

// Auto-delete events older than 48 hours (TTL index)
// Note: expiresAt is a real Date field so TTL works reliably
ViewEventSchema.add({
  expiresAt: { type: Date, default: () => new Date(Date.now() + 48 * 60 * 60 * 1000) },
});
ViewEventSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

const ViewEvent = mongoose.models.ViewEvent || mongoose.model('ViewEvent', ViewEventSchema);

export default ViewEvent;