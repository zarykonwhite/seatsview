
// "use client";

// import { useState, useEffect } from 'react';
// import Link from 'next/link';
// import { BadgeCheck, Search, Heart, Star, Armchair, Image as ImageIcon } from 'lucide-react';

// function RowThumbnail({ images }: { images?: string[] }) {
//   const [index, setIndex] = useState(0);
//   const safeImages = images || [];

//   useEffect(() => {
//     if (safeImages.length <= 1) return;
//     const timer = setInterval(() => {
//       setIndex((prev) => (prev + 1) % safeImages.length);
//     }, 3000);
//     return () => clearInterval(timer);
//   }, [safeImages.length]);

//   if (safeImages.length === 0) {
//     return (
//       <div className="w-full h-full flex items-center justify-center bg-[#1a1a1a]">
//         <ImageIcon className="w-6 h-6 text-gray-600" />
//       </div>
//     );
//   }

//   return (
//     <img 
//       src={safeImages[index]} 
//       alt="Row View" 
//       className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
//     />
//   );
// }

// export default function BlockPageContent({ 
//   venue, block, slug, rowsData 
// }: { 
//   venue: any, block: string, slug: string, rowsData: any[] 
// }) {
//   const [searchRow, setSearchRow] = useState('');

//   const filteredRows = rowsData.filter(row => 
//     row.rowNumber.toLowerCase().includes(searchRow.toLowerCase())
//   );

//   return (
//     <div className="max-w-4xl mx-auto px-4 pt-6 pb-24">
      
//       <div className="flex justify-between items-center mb-4 px-1">
//         <div>
//           <div className="flex items-center gap-2">
//             <h1 className="text-2xl md:text-3xl font-bold text-white">{venue.name}</h1>
//             {venue.isVerified && <BadgeCheck className="w-5 h-5 md:w-6 md:h-6 text-[#4ade80]" />}
//           </div>
//           <p className="text-gray-400 text-sm mt-1">{venue.location}</p>
//           <h2 className="text-lg font-bold text-[#4ade80] mt-2">Block {block}</h2>
//         </div>
        
//         <div className="flex items-center gap-1.5 bg-[#1a1a1a] px-3 py-1.5 rounded-lg border border-white/10">
//           <Armchair className="w-4 h-4 text-[#4ade80]" />
//           <span className="text-white text-sm font-bold">
//             {venue.capacity ? venue.capacity.toLocaleString() : 'N/A'}
//           </span>
//         </div>
//       </div>

//       <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 mt-8">
//         <h2 className="text-xl font-bold text-white">Select Row</h2>
        
//         <div className="relative w-full md:w-80">
//           <input 
//             type="text" 
//             placeholder="Search for Row..." 
//             value={searchRow}
//             onChange={(e) => setSearchRow(e.target.value)}
//             className="w-full bg-[#1a1a1a] text-white text-sm rounded-xl pl-11 pr-4 py-3 border border-white/5 focus:outline-none focus:ring-1 focus:ring-[#4ade80] transition-all"
//           />
//           <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
//         </div>
//       </div>

//       <div className="space-y-4">
//         {filteredRows.map((row) => (
//           <Link 
//             href={`/venue/${slug}/block/${block}/row/${row.rowNumber}`}
//             key={row.rowNumber}
//             className="block bg-[#141414] rounded-2xl p-4 border border-white/5 hover:border-[#4ade80]/50 hover:shadow-[0_0_20px_rgba(74,222,128,0.1)] transition-all group cursor-pointer"
//           >
//             <div className="flex items-center justify-between mb-3">
//               <h3 className="text-lg font-bold text-white group-hover:text-[#4ade80] transition-colors">
//                 {row.rowNumber}
//               </h3>
              
//               <div className="flex items-center gap-4">
//                 <div className="flex items-center gap-1">
//                   {[...Array(5)].map((_, i) => (
//                     <Star 
//                       key={i} 
//                       className={`w-4 h-4 ${i < Math.floor(row.rating) ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-600'}`} 
//                     />
//                   ))}
//                 </div>
//                 <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-md border border-white/5">
//                   <Heart className="w-4 h-4 text-[#4ade80] fill-[#4ade80]" />
//                   <span className="text-gray-200 text-xs font-bold">{row.likes || 0}</span>
//                 </div>
//               </div>
//             </div>

//             <div className="flex gap-4 h-28">
//               <div className="w-[30%] h-full relative rounded-lg overflow-hidden flex-shrink-0 border border-white/10">
//                 <RowThumbnail images={row.images} />
//               </div>

//               <div className="flex-1 flex flex-col justify-center gap-1.5 overflow-hidden">
//                 {row.topReviews.map((review: any, idx: number) => (
//                   <div key={idx} className="flex items-start gap-1 text-xs md:text-sm truncate">
//                     {/* 🚨 FIXED: Rendering real username */}
//                     <span className="text-gray-500 font-medium">@{review.username}:</span>
//                     <span className="text-gray-300 truncate">"{review.text}"</span>
//                   </div>
//                 ))}
//               </div>
//             </div>
//           </Link>
//         ))}

//         {filteredRows.length === 0 && (
//           <div className="text-center py-16 text-gray-500 bg-[#141414] rounded-2xl border border-white/5">
//             <p>No rows found for this block yet.</p>
//             <p className="text-sm mt-1">Be the first to post a review!</p>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }


"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { BadgeCheck, Search, Star, Armchair, Image as ImageIcon } from 'lucide-react';
import StatBadge from '@/components/ui/StatBadge'; // 🚨 Import

function RowThumbnail({ images }: { images?: string[] }) {
  const [index, setIndex] = useState(0);
  const safeImages = images || [];

  useEffect(() => {
    if (safeImages.length <= 1) return;
    const timer = setInterval(() => { setIndex((prev) => (prev + 1) % safeImages.length); }, 3000);
    return () => clearInterval(timer);
  }, [safeImages.length]);

  if (safeImages.length === 0) {
    return <div className="w-full h-full flex items-center justify-center bg-[#1a1a1a]"><ImageIcon className="w-6 h-6 text-gray-600" /></div>;
  }

  return <img src={safeImages[index]} alt="Row View" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />;
}

export default function BlockPageContent({ venue, block, slug, rowsData }: { venue: any, block: string, slug: string, rowsData: any[] }) {
  const [searchRow, setSearchRow] = useState('');
  const filteredRows = rowsData.filter(row => row.rowNumber.toLowerCase().includes(searchRow.toLowerCase()));

  return (
    <div className="max-w-4xl mx-auto px-4 pt-6 pb-24">
      
      <div className="flex justify-between items-center mb-4 px-1">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-bold text-white">{venue.name}</h1>
            {venue.isVerified && <BadgeCheck className="w-5 h-5 md:w-6 md:h-6 text-[#4ade80]" />}
          </div>
          <p className="text-gray-400 text-sm mt-1">{venue.location}</p>
          <h2 className="text-lg font-bold text-[#4ade80] mt-2">Block {block}</h2>
        </div>
        
        <div className="flex items-center gap-1.5 bg-[#1a1a1a] px-3 py-1.5 rounded-lg border border-white/10">
          <Armchair className="w-4 h-4 text-[#4ade80]" />
          <span className="text-white text-sm font-bold">{venue.capacity ? venue.capacity.toLocaleString() : 'N/A'}</span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 mt-8">
        <h2 className="text-xl font-bold text-white">Select Row</h2>
        <div className="relative w-full md:w-80">
          <input type="text" placeholder="Search for Row..." value={searchRow} onChange={(e) => setSearchRow(e.target.value)} className="w-full bg-[#1a1a1a] text-white text-sm rounded-xl pl-11 pr-4 py-3 border border-white/5 focus:outline-none focus:ring-1 focus:ring-[#4ade80] transition-all" />
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-5 h-5" />
        </div>
      </div>

      <div className="space-y-4">
        {filteredRows.map((row) => (
          <Link href={`/venue/${slug}/block/${block}/row/${row.rowNumber}`} key={row.rowNumber} className="block bg-[#141414] rounded-2xl p-4 border border-white/5 hover:border-[#4ade80]/50 hover:shadow-[0_0_20px_rgba(74,222,128,0.1)] transition-all group cursor-pointer">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-white group-hover:text-[#4ade80] transition-colors">{row.rowNumber}</h3>
              
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className={`w-4 h-4 ${i < Math.floor(row.rating) ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-600'}`} />
                  ))}
                </div>
                {/* 🚨 USE STATBADGE HERE 🚨 */}
                <StatBadge count={row.likes} />
              </div>
            </div>

            <div className="flex gap-4 h-28">
              <div className="w-[30%] h-full relative rounded-lg overflow-hidden flex-shrink-0 border border-white/10">
                <RowThumbnail images={row.images} />
              </div>
              <div className="flex-1 flex flex-col justify-center gap-1.5 overflow-hidden">
                {row.topReviews.map((review: any, idx: number) => (
                  <div key={idx} className="flex items-start gap-1 text-xs md:text-sm truncate">
                    <span className="text-gray-500 font-medium">@{review.username}:</span>
                    <span className="text-gray-300 truncate">"{review.text}"</span>
                  </div>
                ))}
              </div>
            </div>
          </Link>
        ))}

        {filteredRows.length === 0 && (
          <div className="text-center py-16 text-gray-500 bg-[#141414] rounded-2xl border border-white/5">
            <p>No rows found for this block yet.</p>
            <p className="text-sm mt-1">Be the first to post a review!</p>
          </div>
        )}
      </div>
    </div>
  );
}