import Review from '@/models/Review';
import ViewEvent from '@/models/ViewEvent';

const VIDEO_REGEX = /\.(mp4|webm|ogg|mov|m4v)$/i;
const isVideo = (url: string) => VIDEO_REGEX.test(url);

const RECENT_WINDOW_HOURS = 48;

export async function getVenuesWithStats(venues: any[]) {
  if (!venues || venues.length === 0) return [];

  const venueNames = venues.map((v: any) => v.name).filter(Boolean);

  // ─── 1. Review stats via ONE aggregation (#37) ────────────────────────────
  // Only approved, non-deleted reviews count toward the public stats.
  const reviewStats = await Review.aggregate([
    {
      $match: {
        venueId: { $in: venueNames },
        moderationStatus: 'approved',
        deletedAt: null,
      },
    },
    {
      $group: {
        _id: '$venueId',
        realReviewCount: { $sum: 1 },
        realLikes: { $sum: { $ifNull: ['$likes', 0] } },
        totalRating: {
          $sum: {
            $cond: [
              { $and: [{ $isNumber: '$rating' }, { $gte: ['$rating', 1] }, { $lte: ['$rating', 5] }] },
              '$rating',
              0,
            ],
          },
        },
      },
    },
  ]);

  const statsByName: Record<string, { realReviewCount: number; realLikes: number; totalRating: number }> = {};
  reviewStats.forEach((s: any) => {
    statsByName[s._id] = {
      realReviewCount: s.realReviewCount,
      realLikes: s.realLikes,
      totalRating: s.totalRating,
    };
  });

  // ─── 2. Recent (48h) view counts via ONE aggregation (#38 / #39) ──────────
  const since = new Date(Date.now() - RECENT_WINDOW_HOURS * 60 * 60 * 1000);

  const recentViewsAgg = await ViewEvent.aggregate([
    { $match: { venueId: { $in: venueNames }, createdAt: { $gte: since } } },
    { $group: { _id: '$venueId', recentViews: { $sum: 1 } } },
  ]);

  const recentByName: Record<string, number> = {};
  recentViewsAgg.forEach((r: any) => { recentByName[r._id] = r.recentViews; });

  // ─── 3. Media selection: candidate reviews (approved only) ────────────────
  const mediaReviews = await Review.find({
    venueId: { $in: venueNames },
    'mediaUrls.0': { $exists: true },
    moderationStatus: 'approved',
    deletedAt: null,
  })
    .select('venueId likes mediaUrls createdAt updatedAt')
    .lean();

  const mediaByVenue: Record<string, any[]> = {};
  mediaReviews.forEach((r: any) => {
    if (!mediaByVenue[r.venueId]) mediaByVenue[r.venueId] = [];
    mediaByVenue[r.venueId].push(r);
  });

  // ─── 4. Merge everything per venue ────────────────────────────────────────
  return venues.map((venue: any) => {
    const s = statsByName[venue.name] || { realReviewCount: 0, realLikes: 0, totalRating: 0 };
    const realRating = s.realReviewCount > 0 ? s.totalRating / s.realReviewCount : 0;

    // Media selection (highest-liked images first, else highest-liked video)
    let displayMedia: { type: 'image' | 'video'; url: string }[] = [];
    const mediaCandidates = mediaByVenue[venue.name] || [];

    if (mediaCandidates.length > 0) {
      const sorted = [...mediaCandidates].sort((a, b) => {
        const likesA = a.likes || 0;
        const likesB = b.likes || 0;
        if (likesB !== likesA) return likesB - likesA;
        return new Date(b.createdAt || b.updatedAt || 0).getTime() - new Date(a.createdAt || a.updatedAt || 0).getTime();
      });

      const highestLikedWithImages = sorted.find(r =>
        r.mediaUrls?.some((url: string) => url && !isVideo(url))
      );

      if (highestLikedWithImages) {
        const images = highestLikedWithImages.mediaUrls.filter((url: string) => url && !isVideo(url));
        displayMedia = images.map((url: string) => ({ type: 'image', url }));
      } else {
        const highestLikedWithVideos = sorted.find(r =>
          r.mediaUrls?.some((url: string) => url && isVideo(url))
        );
        if (highestLikedWithVideos) {
          const video = highestLikedWithVideos.mediaUrls.find((url: string) => url && isVideo(url));
          if (video) displayMedia = [{ type: 'video', url: video }];
        }
      }
    }

    return {
      ...venue,
      realLikes: s.realLikes,
      realReviewCount: s.realReviewCount,
      realRating,
      displayCapacity: venue.officialCapacity || venue.capacity || 0,
      realViews: venue.views || 0,
      recentViews: recentByName[venue.name] || 0,
      displayMedia,
    };
  });
}