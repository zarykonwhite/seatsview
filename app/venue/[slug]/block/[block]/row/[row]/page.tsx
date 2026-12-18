// import Header from '@/components/ui/Header';
// import connectToDatabase from '@/lib/mongodb';
// import Venue from '@/models/Venue';
// import mongoose from 'mongoose';
// import RowPageContent from '@/components/venue/RowPageContent';
// import CreatePostButton from '@/components/ui/CreatePostButton';

// const ReviewSchema = new mongoose.Schema({
//   venueId: String,
//   eventName: String,
//   section: String,
//   row: String,
//   seat: String,
//   rating: Number,
//   reviewText: String,
//   mediaUrls: [String],
//   createdAt: { type: Date, default: Date.now },
// });
// const Review = mongoose.models.Review || mongoose.model('Review', ReviewSchema);

// export const dynamic = 'force-dynamic';

// export default async function RowPage({ 
//   params 
// }: { 
//   params: Promise<{ slug: string, block: string, row: string }> 
// }) {
//   const resolvedParams = await params;
//   const { slug, block, row } = resolvedParams;

//   await connectToDatabase();

//   const venueNameFormatted = slug
//     .split('-')
//     .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1))
//     .join(' ');

//   const venueData = await Venue.findOne({ name: venueNameFormatted }).lean();
  
//   if (!venueData) {
//     return <div className="text-white text-center pt-20">Venue not found.</div>;
//   }

//   // Fetch reviews ONLY for this specific row
//   const reviews = await Review.find({ 
//     venueId: venueData.name,
//     section: block,
//     row: row
//   }).lean();

//   // Group reviews by Seat
//   const seatsMap: { [key: string]: any } = {};
  
//   reviews.forEach((review) => {
//     const seatNumber = review.seat || 'Unknown';
    
//     if (!seatsMap[seatNumber]) {
//       seatsMap[seatNumber] = {
//         seatNumber,
//         reviews: [],
//         totalRating: 0,
//         likes: 0,
//         image: 'https://images.unsplash.com/photo-1560012057-4372e14c5085?q=80&w=600&auto=format&fit=crop' 
//       };
//     }
    
//     seatsMap[seatNumber].reviews.push({
//       user: review.eventName || 'Anonymous',
//       text: review.reviewText,
//     });

//     if (review.mediaUrls && review.mediaUrls.length > 0) {
//       seatsMap[seatNumber].image = review.mediaUrls[0];
//     }

//     seatsMap[seatNumber].totalRating += review.rating;
//   });

//   const seatsData = Object.values(seatsMap).map((seat: any) => ({
//     ...seat,
//     rating: seat.reviews.length > 0 ? (seat.totalRating / seat.reviews.length) : 0,
//     topReviews: seat.reviews.slice(0, 3)
//   })).sort((a: any, b: any) => a.seatNumber.localeCompare(b.seatNumber));

//   const formattedVenue = JSON.parse(JSON.stringify(venueData));

//   return (
//     <main className="min-h-screen bg-[#0f0f0f] pb-24">
//       <Header />
//       <RowPageContent 
//         venue={formattedVenue} 
//         block={block} 
//         row={row} 
//         slug={slug} 
//         seatsData={seatsData} 
//       />

//       <CreatePostButton />
//     </main>
//   );
// }

import Header from '@/components/ui/Header';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import Review from '@/models/Review';
import RowPageContent from '@/components/venue/RowPageContent';
import CreatePostButton from '@/components/ui/CreatePostButton';

export const dynamic = 'force-dynamic';

export default async function RowPage({ params }: { params: Promise<{ slug: string, block: string, row: string }> }) {
  const resolvedParams = await params;
  const { slug, block, row } = resolvedParams;

  await connectToDatabase();

  const venueData = await Venue.findOne({ slug }).lean();
  
  if (!venueData) {
    return (
      <main className="min-h-screen bg-[#0f0f0f] pb-24">
        <Header />
        <div className="max-w-4xl mx-auto px-4 pt-20 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Venue Not Found</h1>
          <p className="text-gray-400">We couldn't find a venue with that name.</p>
        </div>
      </main>
    );
  }

  const reviews = await Review.find({ venueId: venueData.name, section: block, row: row }).lean();

  const seatsMap: { [key: string]: any } = {};
  
  reviews.forEach((review: any) => {
    const seatNumber = review.seat || 'Unknown';
    if (!seatsMap[seatNumber]) {
      seatsMap[seatNumber] = { seatNumber, reviews: [], totalRating: 0, likes: 0, image: null };
    }
    
    seatsMap[seatNumber].reviews.push({ username: review.username || 'Anonymous', text: review.reviewText });

    if (review.mediaUrls && review.mediaUrls.length > 0) {
      const isVideo = (url: string) => /\.(mp4|webm|ogg|mov|m4v)$/i.test(url);
      const firstImage = review.mediaUrls.find((url: string) => !isVideo(url));
      if (firstImage) seatsMap[seatNumber].image = firstImage;
    }

    seatsMap[seatNumber].totalRating += review.rating;
    // 🚨 Sums up all likes in this seat
    seatsMap[seatNumber].likes += (review.likes || 0);
  });

  const seatsData = Object.values(seatsMap).map((seat: any) => ({
    ...seat,
    rating: seat.reviews.length > 0 ? (seat.totalRating / seat.reviews.length) : 0,
    topReviews: seat.reviews.slice(0, 3)
  })).sort((a: any, b: any) => a.seatNumber.localeCompare(b.seatNumber));

  const formattedVenue = JSON.parse(JSON.stringify(venueData));

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />
      <RowPageContent venue={formattedVenue} block={block} row={row} slug={slug} seatsData={seatsData} />
      <CreatePostButton />
    </main>
  );
}