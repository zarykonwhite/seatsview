// "use client";

// import { useState } from 'react';
// import Link from 'next/link';
// import { BadgeCheck, Search, Heart, Star, Armchair } from 'lucide-react';

// export default function RowPageContent({ venue, block, row, slug, seatsData }: { venue: any, block: string, row: string, slug: string, seatsData: any[] }) {
//   const [searchSeat, setSearchSeat] = useState('');

//   const filteredSeats = seatsData.filter(seat => 
//     seat.seatNumber.toLowerCase().includes(searchSeat.toLowerCase())
//   );

//   return (
//     <div className="max-w-4xl mx-auto px-4 pt-6">
      
//       {/* --- TOP INFO SECTION --- */}
//       <div className="flex justify-between items-center mb-4 px-1">
//         <div>
//           <div className="flex items-center gap-2">
//             <h1 className="text-2xl md:text-3xl font-bold text-white">
//               {venue.name}
//             </h1>
//             {venue.isVerified && <BadgeCheck className="w-5 h-5 md:w-6 md:h-6 text-[#4ade80]" />}
//           </div>
//           <p className="text-gray-400 text-sm mt-1">
//             {venue.location}
//           </p>
//           <h2 className="text-lg font-bold text-[#4ade80] mt-2">
//             Block {block} • Row {row}
//           </h2>
//         </div>
        
//         <div className="flex items-center gap-1.5 bg-[#1a1a1a] px-3 py-1.5 rounded-lg border border-white/10">
//           <Armchair className="w-4 h-4 text-[#4ade80]" />
//           <span className="text-white text-sm font-bold">
//             {venue.capacity ? venue.capacity.toLocaleString() : 'N/A'}
//           </span>
//         </div>
//       </div>

//       {/* --- SELECT SEAT & SEARCH BAR --- */}
//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 mt-8">
//         <h2 className="text-xl font-bold text-white">Select Seat</h2>
        
//         <div className="relative w-full md:w-80">
//           <input 
//             type="text" 
//             placeholder="Search for Seat..." 
//             value={searchSeat}
//             onChange={(e) => setSearchSeat(e.target.value)}
//             className="w-full bg-[#1a1a1a] text-white text-sm rounded-xl pl-11 pr-4 py-3 border border-white/5 focus:outline-none focus:ring-1 focus:ring-[#4ade80] transition-all"
//           />
//           <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
//         </div>
//       </div>

//       {/* --- SEATS FEED --- */}
//       <div className="space-y-4">
//         {filteredSeats.map((seat) => (
//           <Link 
//             href={`/venue/${slug}/block/${block}/row/${row}/seat/${seat.seatNumber}`}
//             key={seat.seatNumber}
//             className="block bg-[#141414] rounded-2xl p-4 border border-white/5 hover:border-[#4ade80]/50 hover:shadow-[0_0_20px_rgba(74,222,128,0.1)] transition-all group cursor-pointer"
//           >
//             <div className="flex items-center justify-between mb-3">
//               <h3 className="text-lg font-bold text-white group-hover:text-[#4ade80] transition-colors">
//                 {seat.seatNumber}
//               </h3>
              
//               <div className="flex items-center gap-4">
//                 <div className="flex items-center gap-1">
//                   {[...Array(5)].map((_, i) => (
//                     <Star 
//                       key={i} 
//                       className={`w-4 h-4 ${i < Math.floor(seat.rating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-600'}`} 
//                     />
//                   ))}
//                 </div>
//                 <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-md border border-white/5">
//                   <Heart className="w-4 h-4 text-red-500 fill-red-500" />
//                   <span className="text-gray-200 text-xs font-bold">{seat.likes}</span>
//                 </div>
//               </div>
//             </div>

//             <div className="flex gap-4 h-28">
//               <div className="w-[30%] h-full relative rounded-lg overflow-hidden flex-shrink-0 border border-white/10">
//                 <img src={seat.image} alt={`Seat ${seat.seatNumber}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
//               </div>

//               <div className="flex-1 flex flex-col justify-center gap-1.5 overflow-hidden">
//                 {seat.topReviews.map((review: any, idx: number) => (
//                   <div key={idx} className="flex items-start gap-1 text-xs md:text-sm truncate">
//                     <span className="text-gray-500 font-medium">{review.user}:</span>
//                     <span className="text-gray-300 truncate">"{review.text}"</span>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </Link>
//         ))}

//         {filteredSeats.length === 0 && (
//           <div className="text-center py-10 text-gray-500">
//             No seats found for this row yet.
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }


"use client";

import { useState } from 'react';
import Link from 'next/link';
import { BadgeCheck, Search, Star, Armchair, Image as ImageIcon } from 'lucide-react';
import StatBadge from '@/components/ui/StatBadge'; // 🚨 Import

export default function RowPageContent({ venue, block, row, slug, seatsData }: { venue: any, block: string, row: string, slug: string, seatsData: any[] }) {
  const [searchSeat, setSearchSeat] = useState('');
  const filteredSeats = seatsData.filter(seat => seat.seatNumber.toLowerCase().includes(searchSeat.toLowerCase()));

  return (
    <div className="max-w-4xl mx-auto px-4 pt-6">
      
      <div className="flex justify-between items-center mb-4 px-1">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-bold text-white">{venue.name}</h1>
            {venue.isVerified && <BadgeCheck className="w-5 h-5 md:w-6 md:h-6 text-[#4ade80]" />}
          </div>
          <p className="text-gray-400 text-sm mt-1">{venue.location}</p>
          <h2 className="text-lg font-bold text-[#4ade80] mt-2">Block {block} • Row {row}</h2>
        </div>
        
        <div className="flex items-center gap-1.5 bg-[#1a1a1a] px-3 py-1.5 rounded-lg border border-white/10">
          <Armchair className="w-4 h-4 text-[#4ade80]" />
          <span className="text-white text-sm font-bold">{venue.capacity ? venue.capacity.toLocaleString() : 'N/A'}</span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 mt-8">
        <h2 className="text-xl font-bold text-white">Select Seat</h2>
        <div className="relative w-full md:w-80">
          <input type="text" placeholder="Search for Seat..." value={searchSeat} onChange={(e) => setSearchSeat(e.target.value)} className="w-full bg-[#1a1a1a] text-white text-sm rounded-xl pl-11 pr-4 py-3 border border-white/5 focus:outline-none focus:ring-1 focus:ring-[#4ade80] transition-all" />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
        </div>
      </div>

      <div className="space-y-4">
        {filteredSeats.map((seat) => (
          <Link href={`/venue/${slug}/block/${block}/row/${row}/seat/${seat.seatNumber}`} key={seat.seatNumber} className="block bg-[#141414] rounded-2xl p-4 border border-white/5 hover:border-[#4ade80]/50 hover:shadow-[0_0_20px_rgba(74,222,128,0.1)] transition-all group cursor-pointer">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-white group-hover:text-[#4ade80] transition-colors">{seat.seatNumber}</h3>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.floor(seat.rating) ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-600'}`} />
                  ))}
                </div>
                {/* 🚨 USE STATBADGE HERE 🚨 */}
                <StatBadge count={seat.likes} />
              </div>
            </div>

            <div className="flex gap-4 h-28">
              <div className="w-[30%] h-full relative rounded-lg overflow-hidden flex-shrink-0 border border-white/10 bg-[#1a1a1a] flex items-center justify-center">
                {seat.image ? (
                  <img src={seat.image} alt={`Seat ${seat.seatNumber}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                ) : (
                  <div className="flex flex-col items-center justify-center text-gray-600">
                    <ImageIcon className="w-6 h-6 mb-1" />
                    <span className="text-[10px] font-medium">No Image</span>
                  </div>
                )}
              </div>
              <div className="flex-1 flex flex-col justify-center gap-1.5 overflow-hidden">
                {seat.topReviews.map((review: any, idx: number) => (
                  <div key={idx} className="flex items-start gap-1 text-xs md:text-sm truncate">
                    <span className="text-gray-500 font-medium">@{review.username}:</span>
                    <span className="text-gray-300 truncate">"{review.text}"</span>
                  </div>
                ))}
              </div>
            </div>
          </Link>
        ))}

        {filteredSeats.length === 0 && (
          <div className="text-center py-10 text-gray-500">No seats found for this row yet.</div>
        )}
      </div>
    </div>
  );
}