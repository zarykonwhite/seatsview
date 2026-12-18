// "use client";

// import { useState } from 'react';
// import { BadgeCheck } from 'lucide-react';
// import FilterBar from './FilterBar';
// import ReviewCard from './ReviewCard';

// export default function SeatPageContent({ venue, block, row, seat, reviews, uniqueEvents }: { 
//   venue: any, block: string, row: string, seat: string, reviews: any[], uniqueEvents: string[] 
// }) {
//   const [sortBy, setSortBy] = useState<'latest' | 'likes' | 'comments'>('latest');
//   const [selectedEvent, setSelectedEvent] = useState('');

//   const processedReviews = reviews
//     .filter(r => selectedEvent ? r.eventName === selectedEvent : true)
//     .sort((a, b) => {
//       if (sortBy === 'latest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
//       if (sortBy === 'likes') return (b.likes || 0) - (a.likes || 0);
//       if (sortBy === 'comments') return (b.comments || 0) - (a.comments || 0);
//       return 0;
//     });

//   const venueSlug = venue.name.toLowerCase().replace(/\s+/g, '-');

//   return (
//     <div className="max-w-2xl mx-auto px-4 pt-6 pb-32">
      
//       {/* Header Info */}
//       <div className="mb-6">
//         <div className="flex items-center gap-2">
//           <h1 className="text-2xl font-bold text-white">{venue.name}</h1>
//           {venue.isVerified && <BadgeCheck className="w-5 h-5 text-[#4ade80]" />}
//         </div>
//         <div className="flex items-center gap-2 mt-2 text-sm text-gray-400 font-medium">
//           <span>Block {block}</span><span className="text-gray-600">{'>>'}</span>
//           <span>Row {row}</span><span className="text-gray-600">{'>>'}</span>
//           <span className="text-[#4ade80]">Seat {seat}</span>
//         </div>
//       </div>

//       <FilterBar 
//         sortBy={sortBy} 
//         setSortBy={setSortBy} 
//         events={uniqueEvents} 
//         selectedEvent={selectedEvent} 
//         setSelectedEvent={setSelectedEvent} 
//       />

//       <div className="space-y-6">
//         {processedReviews.map((review) => (
//           <ReviewCard 
//             key={review._id} 
//             review={review} 
//             venueSlug={venueSlug} 
//             block={block} 
//             row={row} 
//             seat={seat} 
//           />
//         ))}

//         {processedReviews.length === 0 && (
//           <div className="text-center py-20 text-gray-500">
//             No reviews match your filters for this specific seat.
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

"use client";

import { useState } from 'react';
import { BadgeCheck } from 'lucide-react';
import FilterBar from './FilterBar';
import ReviewCard from './ReviewCard';

export default function SeatPageContent({ venue, block, row, seat, reviews, uniqueEvents, highlightId }: { 
  venue: any, block: string, row: string, seat: string, reviews: any[], uniqueEvents: string[], highlightId?: string 
}) {
  const [sortBy, setSortBy] = useState<'latest' | 'likes' | 'comments'>('latest');
  const [selectedEvent, setSelectedEvent] = useState('');

  // 🚨 SORTING LOGIC WITH HIGHLIGHT SUPPORT
  const processedReviews = reviews
    .filter(r => selectedEvent ? r.eventName === selectedEvent : true)
    .sort((a, b) => {
      // 1. If a highlightId is provided, force that specific review to the top (-1)
      if (highlightId) {
        if (a._id === highlightId) return -1;
        if (b._id === highlightId) return 1;
      }

      // 2. Otherwise, use the standard user-selected sorting
      if (sortBy === 'latest') return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      if (sortBy === 'likes') return (b.likes || 0) - (a.likes || 0);
      if (sortBy === 'comments') return (b.comments || 0) - (a.comments || 0);
      return 0;
    });

  const venueSlug = venue.name.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="max-w-2xl mx-auto px-4 pt-6 pb-32">
      
      {/* Header Info */}
      <div className="mb-6">
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-bold text-white">{venue.name}</h1>
          {venue.isVerified && <BadgeCheck className="w-5 h-5 text-[#4ade80]" />}
        </div>
        <div className="flex items-center gap-2 mt-2 text-sm text-gray-400 font-medium">
          <span>Block {block}</span><span className="text-gray-600">{'>>'}</span>
          <span>Row {row}</span><span className="text-gray-600">{'>>'}</span>
          <span className="text-[#4ade80]">Seat {seat}</span>
        </div>
      </div>

      <FilterBar 
        sortBy={sortBy} 
        setSortBy={setSortBy} 
        events={uniqueEvents} 
        selectedEvent={selectedEvent} 
        setSelectedEvent={setSelectedEvent} 
      />

      <div className="space-y-6">
        {processedReviews.map((review) => (
          <ReviewCard 
            key={review._id} 
            review={review} 
            venueSlug={venueSlug} 
            block={block} 
            row={row} 
            seat={seat} 
          />
        ))}

        {processedReviews.length === 0 && (
          <div className="text-center py-20 text-gray-500">
            No reviews match your filters for this specific seat.
          </div>
        )}
      </div>
    </div>
  );
}