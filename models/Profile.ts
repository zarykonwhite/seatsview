import mongoose from 'mongoose';

const ProfileSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    username: { type: String, required: true },
    usernameLower: { type: String, required: true, unique: true, index: true },
    role: { type: String, enum: ['user', 'moderator', 'admin'], default: 'user' },
    lastActiveAt: { type: Date, default: null },

    // ─── Bands / Level / Rank ───────────────────────────────────────────────
    bands: { type: Number, default: 0 },        // lifetime bands
    level: { type: Number, default: 0 },        // Level N requires N × 100 bands
    liveStreak: { type: Number, default: 0 },   // total live events reviewed (all-time)
    reviewCount: { type: Number, default: 0 },  // lifetime reviews posted
    likesReceived: { type: Number, default: 0 },// lifetime likes received on reviews
    nationalRank: { type: Number, default: 0 }, // cached rank by lifetime bands (recomputed on award)

    // ─── Award dedup guard ──────────────────────────────────────────────────
    // Bands awarded per review — so likes/views bonuses are only granted once.
    awardedLikeBands: { type: Number, default: 0 },
    awardedViewBands: { type: Number, default: 0 },
  },
  { timestamps: true }
);

// ─── Indexes ─────────────────────────────────────────────────────────────────
// National rank leaderboard — sort by bands desc, then reviewCount desc, then createdAt asc
ProfileSchema.index({ bands: -1, reviewCount: -1, createdAt: 1 });

const Profile =
  mongoose.models.Profile || mongoose.model('Profile', ProfileSchema);

export default Profile;