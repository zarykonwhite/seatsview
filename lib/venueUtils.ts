import Review from '@/models/Review';

export async function getVenuesWithStats(venues: any[]) {
  const allReviews = await Review.find({}).lean();

  // 1. Group reviews by venue
  const venueReviewsMap: { [key: string]: any[] } = {};
  
  allReviews.forEach((review: any) => {
    const vName = review.venueId;
    if (!venueReviewsMap[vName]) venueReviewsMap[vName] = [];
    venueReviewsMap[vName].push(review);
  });

  // 2. Process each venue
  return venues.map((venue: any) => {
    const reviews = venueReviewsMap[venue.name] || [];

    // Calculate Totals
    let totalLikes = 0;
    let totalRating = 0;
    reviews.forEach((r: any) => {
      totalLikes += (r.likes || 0);
      totalRating += r.rating;
    });

    const realReviewCount = reviews.length;
    const realRating = realReviewCount > 0 ? (totalRating / realReviewCount) : 0;

    // 🚨 3. MEDIA SELECTION LOGIC 🚨
    let displayMedia: { type: 'image' | 'video', url: string }[] = [];

    if (reviews.length > 0) {
      // Sort reviews: Highest Likes first, then Newest
      const sortedReviews = [...reviews].sort((a, b) => {
        const likesA = a.likes || 0;
        const likesB = b.likes || 0;
        if (likesB !== likesA) return likesB - likesA;
        return new Date(b.createdAt || b.updatedAt || 0).getTime() - new Date(a.createdAt || a.updatedAt || 0).getTime();
      });

      const isVideo = (url: string) => /\.(mp4|webm|ogg|mov|m4v)$/i.test(url);

      // Scenario A: Find the highest liked review WITH images
      const highestLikedWithImages = sortedReviews.find(r => 
        r.mediaUrls && r.mediaUrls.some((url: string) => url && !isVideo(url))
      );

      if (highestLikedWithImages) {
        // Show its images
        const images = highestLikedWithImages.mediaUrls.filter((url: string) => url && !isVideo(url));
        displayMedia = images.map((url: string) => ({ type: 'image', url }));
      } 
      else {
        // Scenario B: No images exist in any review. Fall back to the latest review WITH a video.
        const highestLikedWithVideos = sortedReviews.find(r => 
          r.mediaUrls && r.mediaUrls.some((url: string) => url && isVideo(url))
        );

        if (highestLikedWithVideos) {
          // Show its first video
          const video = highestLikedWithVideos.mediaUrls.find((url: string) => url && isVideo(url));
          if (video) displayMedia = [{ type: 'video', url: video }];
        }
      }
    }

    return {
      ...venue,
      realLikes: totalLikes,
      realReviewCount: realReviewCount,
      realRating: realRating,
      displayCapacity: venue.officialCapacity || venue.capacity || 0,
      realViews: venue.views || 0,
      displayMedia, // 🚨 Pass the calculated media array
    };
  });
}