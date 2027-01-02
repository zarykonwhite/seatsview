import mongoose from 'mongoose';

// ─── Typed data shape ────────────────────────────────────────────────────────

export interface ILiveWrap {
  userId: string;          // Supabase user id — the reviewer
  username: string;        // denormalized snapshot of @handle at award time
  reviewId: string;        // the GPS-verified live review
  eventName: string;       // e.g. "Super Bowl LXI"
  venueName: string;       // venue name (matches Venue.name)
  venueSlug: string;       // for linking back to the venue page
  venueLogoUrl?: string;   // optional logo shown on the card footer
  eventLogoUrl?: string;   // optional event logo shown on the card footer

  eventDate: string;       // YYYY-MM-DD — one Live Wrap per user per event date
  streak: number;          // snapshot: total live events reviewed at award time

  // ─── Band / Level / Rank snapshot at award time ───────────────────────────
  bandsAwarded: number;    // bands this Live Wrap granted
  totalBands: number;      // user's lifetime bands at award time
  level: number;           // level at award time
  levelProgress: number;   // 0–100 — progress toward the next level (for the card bar)
  nationalRank: number;    // national rank at award time

  createdAt: Date;
}

// ─── Schema ──────────────────────────────────────────────────────────────────

const LiveWrapSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    username: { type: String, required: true },
    reviewId: { type: String, required: true, index: true },
    eventName: { type: String, required: true },
    venueName: { type: String, required: true },
    venueSlug: { type: String, required: true },
    venueLogoUrl: { type: String, default: null },
    eventLogoUrl: { type: String, default: null },
    eventDate: { type: String, required: true },

    streak: { type: Number, default: 0 },

    bandsAwarded: { type: Number, default: 0 },
    totalBands: { type: Number, default: 0 },
    level: { type: Number, default: 0 },
    levelProgress: { type: Number, default: 0 },
    nationalRank: { type: Number, default: 0 },

    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// One Live Wrap per user per event date — multi-day events can award
// one per date, but never two for the same user + same date.
LiveWrapSchema.index({ userId: 1, eventDate: 1, venueName: 1 }, { unique: true });

// Fast profile-tab queries (newest first)
LiveWrapSchema.index({ userId: 1, createdAt: -1 });

const LiveWrap =
  mongoose.models.LiveWrap || mongoose.model('LiveWrap', LiveWrapSchema);

export default LiveWrap;