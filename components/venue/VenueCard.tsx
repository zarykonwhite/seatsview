// import { Eye, Armchair, Heart, Star } from 'lucide-react';
// import { formatCompactNumber, formatExactNumber } from '@/lib/formatNumber';
// import Link from 'next/link';

// export default function VenueCard({ venue }: { venue: any }) {
//   const { 
//     realLikes = 0, 
//     realViews = 0, 
//     displayCapacity = 0, 
//     realReviewCount = 0, 
//     realRating = 0 
//   } = venue;

//   return (
//     <Link href={`/venue/${venue.slug}`} className="group relative flex-none w-[75vw] md:w-[300px] snap-start cursor-pointer rounded-2xl border-2 border-transparent transition-all duration-300 hover:border-[#4ade80] hover:shadow-[0_0_20px_rgba(74,222,128,0.3),0_0_10px_rgba(74,222,128,0.2)] block">
      
//       <div className="relative w-full h-48 md:h-56 rounded-[14px] overflow-hidden">
//         <img src={venue.imageUrl} alt={venue.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        
//         <div className="absolute top-0 left-0 w-full p-4 bg-gradient-to-b from-black/80 to-transparent">
//           <h3 className="text-white font-bold text-lg leading-tight">{venue.name}</h3>
//           <p className="text-gray-300 text-xs mt-1">{venue.location}</p>
//         </div>

//         <div className="absolute top-4 right-4 flex items-center gap-1 bg-black/50 backdrop-blur-md px-2 py-1 rounded-full">
//           <Heart className="w-3 h-3 text-[#4ade80] fill-[#4ade80]" />
//           <span className="text-white text-[10px] font-medium">{formatCompactNumber(realLikes)}</span>
//         </div>

//         <div className="absolute bottom-0 left-0 w-full p-3 bg-gradient-to-t from-black/90 to-transparent flex items-center justify-between">
//           <div className="flex items-center gap-3">
//             <div className="flex items-center gap-1 bg-[#4ade80]/20 px-2 py-1 rounded-md">
//               <Eye className="w-3 h-3 text-[#4ade80]" />
//               <span className="text-[#4ade80] text-[10px] font-bold">{formatCompactNumber(realViews)}</span>
//             </div>
//             <div className="flex items-center gap-1">
//               <Armchair className="w-3 h-3 text-gray-400" />
//               <span className="text-white text-[10px] font-medium">{formatExactNumber(displayCapacity)}</span>
//             </div>
//           </div>

//           <div className="flex items-center gap-1">
//             <span className="text-gray-400 text-[10px] mr-1">({formatCompactNumber(realReviewCount)})</span>
//             <div className="flex">
//               {[...Array(5)].map((_, i) => (
//                 // 🚨 FIXED: Yellow changed to #4ade80
//                 <Star key={i} className={`w-3 h-3 ${i < Math.floor(realRating) ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-500'}`} />
//               ))}
//             </div>
//           </div>
//         </div>
//       </div>
//     </Link>
//   );
// }

"use client";

import { useState, useEffect } from 'react';
import { Eye, Armchair, Heart, Star, Image as ImageIcon } from 'lucide-react';
import { formatCompactNumber, formatExactNumber } from '@/lib/formatNumber';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

// --- SUB-COMPONENT: AUTO-SLIDESHOW THUMBNAIL ---
function VenueThumbnail({ media }: { media: { type: string, url: string }[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  // 🚨 PROFESSIONAL FIX: Track if the component has mounted on the client
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Auto-slide only if we have more than 1 image
  useEffect(() => {
    if (media.length <= 1 || media[0].type === 'video') return;
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % media.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [media]);

  if (!media || media.length === 0) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#1a1a1a]">
        <ImageIcon className="w-8 h-8 text-gray-600" />
      </div>
    );
  }

  const current = media[currentIndex];

  if (current.type === 'video') {
    // 🚨 FIX: Render a static placeholder on the server to prevent hydration mismatch
    if (!isMounted) {
      return <div className="w-full h-full bg-[#1a1a1a]" />; 
    }

    return (
      <video 
        src={current.url} 
        loop 
        muted 
        playsInline 
        autoPlay 
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
    );
  }

  // Image Logic
  return (
    <AnimatePresence mode="wait">
      <motion.img 
        key={current.url}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.5 }}
        src={current.url} 
        alt="Venue View" 
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
      />
    </AnimatePresence>
  );
}

export default function VenueCard({ venue }: { venue: any }) {
  const { 
    realLikes = 0, 
    realViews = 0, 
    displayCapacity = 0, 
    realReviewCount = 0, 
    realRating = 0,
    displayMedia = []
  } = venue;

  return (
    <Link href={`/venue/${venue.slug}`} className="group relative flex-none w-[75vw] md:w-[300px] snap-start cursor-pointer rounded-2xl border-2 border-transparent transition-all duration-300 hover:border-[#4ade80] hover:shadow-[0_0_20px_rgba(74,222,128,0.3),0_0_10px_rgba(74,222,128,0.2)] block">
      
      <div className="relative w-full h-48 md:h-56 rounded-[14px] overflow-hidden bg-black">
        
        <VenueThumbnail media={displayMedia} />
        
        <div className="absolute top-0 left-0 w-full p-4 bg-gradient-to-b from-black/80 to-transparent">
          <h3 className="text-white font-bold text-lg leading-tight">{venue.name}</h3>
          <p className="text-gray-300 text-xs mt-1">{venue.location}</p>
        </div>

        <div className="absolute top-4 right-4 flex items-center gap-1 bg-black/50 backdrop-blur-md px-2 py-1 rounded-full">
          <Heart className="w-3 h-3 text-[#4ade80] fill-[#4ade80]" />
          <span className="text-white text-[10px] font-medium">{formatCompactNumber(realLikes)}</span>
        </div>

        <div className="absolute bottom-0 left-0 w-full p-3 bg-gradient-to-t from-black/90 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-[#4ade80]/20 px-2 py-1 rounded-md">
              <Eye className="w-3 h-3 text-[#4ade80]" />
              <span className="text-[#4ade80] text-[10px] font-bold">{formatCompactNumber(realViews)}</span>
            </div>
            <div className="flex items-center gap-1">
              <Armchair className="w-3 h-3 text-gray-400" />
              <span className="text-white text-[10px] font-medium">{formatExactNumber(displayCapacity)}</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-gray-400 text-[10px] mr-1">({formatCompactNumber(realReviewCount)})</span>
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-3 h-3 ${i < Math.floor(realRating) ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-500'}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}