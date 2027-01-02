import connectToDatabase from '@/lib/mongodb';
import Profile from '@/models/Profile';

/**
 * Band rules (locked):
 *  - First review           = 50 bands
 *  - Each subsequent review = 25 bands
 *  - 3 likes on a review    = 1 band   (per review)
 *  - 20 unique views        = 1 band   (per review)
 *  - Live-event review      = +100 bands
 *
 * Level N requires N × 100 bands.
 * National rank = lifetime bands (ties → more reviews → earlier join).
 * Streak = total live events reviewed (all-time).
 */

export const FIRST_REVIEW_BANDS = 50;
export const SUBSEQUENT_REVIEW_BANDS = 25;
export const LIVE_REVIEW_BONUS_BANDS = 100;
export const LIKES_PER_BAND = 3;
export const VIEWS_PER_BAND = 20;
export const BANDS_PER_LEVEL = 100;

/** Level from lifetime bands: Level N requires N × 100 bands. */
export function levelFromBands(bands: number): number {
  return Math.floor((bands || 0) / BANDS_PER_LEVEL);
}

/** Progress 0–100 toward the next level. */
export function levelProgress(bands: number): number {
  const b = bands || 0;
  return Math.round(((b % BANDS_PER_LEVEL) / BANDS_PER_LEVEL) * 100);
}

/**
 * Compute national rank for a given lifetime band total.
 * Rank = 1 + (number of profiles with strictly more bands),
 * ties broken by reviewCount (more = better), then createdAt (earlier = better).
 */
export async function computeNationalRank(userId: string): Promise<number> {
  await connectToDatabase();
  const me: any = await Profile.findOne({ userId }).lean();
  if (!me) return 0;

  const ahead = await Profile.countDocuments({
    $or: [
      { bands: { $gt: me.bands || 0 } },
      {
        bands: me.bands || 0,
        reviewCount: { $gt: me.reviewCount || 0 },
      },
      {
        bands: me.bands || 0,
        reviewCount: me.reviewCount || 0,
        createdAt: { $lt: me.createdAt },
      },
    ],
  });

  return ahead + 1;
}

/**
 * Award bands for a new review (called after the Review is created).
 * Handles: first-review vs subsequent-review + live bonus.
 * Returns { awarded, totalBands, level, progress, streak, nationalRank }.
 */
export async function awardReviewBands(params: {
  userId: string;
  isLiveVerified: boolean;
}): Promise<{
  awarded: number;
  totalBands: number;
  level: number;
  progress: number;
  streak: number;
  nationalRank: number;
}> {
  await connectToDatabase();

  const { userId, isLiveVerified } = params;

  let profile: any = await Profile.findOne({ userId });
  if (!profile) {
    // Profile should exist by now (getUsernameForUser creates it) — guard anyway.
    profile = await Profile.create({
      userId,
      username: 'Anonymous',
      usernameLower: `anon_${Date.now()}`,
    });
  }

  const isFirstReview = (profile.reviewCount || 0) === 0;
  let awarded = isFirstReview ? FIRST_REVIEW_BANDS : SUBSEQUENT_REVIEW_BANDS;
  if (isLiveVerified) awarded += LIVE_REVIEW_BONUS_BANDS;

  profile.bands = (profile.bands || 0) + awarded;
  profile.reviewCount = (profile.reviewCount || 0) + 1;
  if (isLiveVerified) {
    profile.liveStreak = (profile.liveStreak || 0) + 1;
  }
  profile.level = levelFromBands(profile.bands);
  await profile.save();

  const nationalRank = await computeNationalRank(userId);
  profile.nationalRank = nationalRank;
  await profile.save();

  return {
    awarded,
    totalBands: profile.bands,
    level: profile.level,
    progress: levelProgress(profile.bands),
    streak: profile.liveStreak || 0,
    nationalRank,
  };
}

/**
 * Award bands for likes / views accumulated on the user's reviews.
 * Called by a lightweight endpoint or on review fetch — idempotent via
 * Profile.awardedLikeBands / awardedViewBands.
 */
export async function syncLikeAndViewBands(userId: string): Promise<number> {
  await connectToDatabase();
  const profile: any = await Profile.findOne({ userId });
  if (!profile) return 0;

  const totalLikes = profile.likesReceived || 0;
  const likeBandsTarget = Math.floor(totalLikes / LIKES_PER_BAND);

  if (likeBandsTarget > (profile.awardedLikeBands || 0)) {
    const delta = likeBandsTarget - (profile.awardedLikeBands || 0);
    profile.bands = (profile.bands || 0) + delta;
    profile.awardedLikeBands = likeBandsTarget;
    profile.level = levelFromBands(profile.bands);
    await profile.save();
    return delta;
  }
  return 0;
}