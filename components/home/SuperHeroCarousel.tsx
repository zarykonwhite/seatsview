// "use client";

// import { useState, useEffect, useRef } from 'react';
// import { Armchair, Star, ChevronLeft, ChevronRight } from 'lucide-react';
// import Image from 'next/image';
// import Link from 'next/link';
// import { formatCompactNumber, formatExactNumber } from '@/lib/formatNumber';

// export default function SuperHeroCarousel({ events }: { events: any[] }) {
//   const scrollRef = useRef<HTMLDivElement>(null);
//   const touchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
//   const autoScrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
//   const [isInteracting, setIsInteracting] = useState(false);

//   // 🚨 DATA PREPARATION: Clone the first item and add to the end
//   // This is required for the infinite loop to work without scrolling backwards.
//   const loopedEvents = events.length > 0 ? [...events, { ...events[0], isClone: true }] : [];

//   // 🚨 AUTOMATED CIRCULAR SCROLL
//   const startAutoScroll = () => {
//     if (isInteracting) return;
//     if (autoScrollTimeoutRef.current) clearTimeout(autoScrollTimeoutRef.current);

//     autoScrollTimeoutRef.current = setTimeout(() => {
//       if (scrollRef.current) {
//         const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        
//         // If we are at the very end (the clone), snap instantly back to the start without animation
//         if (scrollLeft >= (scrollWidth - clientWidth - 10)) {
//           scrollRef.current.scrollTo({ left: 0, behavior: 'instant' });
          
//           // Wait a tiny fraction of a second, then scroll to the next card
//           setTimeout(() => {
//             if (scrollRef.current) {
//               scrollRef.current.scrollBy({ left: scrollRef.current.clientWidth, behavior: 'smooth' });
//               startAutoScroll(); // Recursively continue
//             }
//           }, 50);
//         } else {
//           // Normal scroll to the next card
//           scrollRef.current.scrollBy({ left: clientWidth, behavior: 'smooth' });
//           startAutoScroll(); // Recursively continue
//         }
//       }
//     }, 6000);
//   };

//   useEffect(() => {
//     startAutoScroll();
//     return () => {
//       if (autoScrollTimeoutRef.current) clearTimeout(autoScrollTimeoutRef.current);
//     };
//   }, [isInteracting, events.length]);

//   // Pause timer on interaction
//   const handleMouseEnter = () => {
//     setIsInteracting(true);
//     if (autoScrollTimeoutRef.current) clearTimeout(autoScrollTimeoutRef.current);
//   };
  
//   const handleMouseLeave = () => {
//     setIsInteracting(false);
//     startAutoScroll();
//   };
  
//   const handleTouchStart = () => {
//     setIsInteracting(true);
//     if (touchTimeoutRef.current) clearTimeout(touchTimeoutRef.current);
//     if (autoScrollTimeoutRef.current) clearTimeout(autoScrollTimeoutRef.current);
//   };
  
//   const handleTouchEnd = () => {
//     if (touchTimeoutRef.current) clearTimeout(touchTimeoutRef.current);
//     touchTimeoutRef.current = setTimeout(() => {
//       setIsInteracting(false);
//       startAutoScroll();
//     }, 5000);
//   };

//   // Virtual Navigation Buttons
//   const scroll = (direction: 'left' | 'right') => {
//     if (scrollRef.current) {
//       const { clientWidth, scrollLeft, scrollWidth } = scrollRef.current;
      
//       if (direction === 'right') {
//         if (scrollLeft >= (scrollWidth - clientWidth - 10)) {
//           // If at end, snap to start and scroll
//           scrollRef.current.scrollTo({ left: 0, behavior: 'instant' });
//           setTimeout(() => {
//             if (scrollRef.current) scrollRef.current.scrollBy({ left: clientWidth, behavior: 'smooth' });
//           }, 50);
//         } else {
//           scrollRef.current.scrollBy({ left: clientWidth, behavior: 'smooth' });
//         }
//       } else {
//         // Handle Left Scroll: If at start, jump to the end (clone) instantly then scroll left
//         if (scrollLeft <= 10) {
//           scrollRef.current.scrollTo({ left: scrollWidth - clientWidth, behavior: 'instant' });
//           setTimeout(() => {
//             if (scrollRef.current) scrollRef.current.scrollBy({ left: -clientWidth, behavior: 'smooth' });
//           }, 50);
//         } else {
//           scrollRef.current.scrollBy({ left: -clientWidth, behavior: 'smooth' });
//         }
//       }
//     }
//   };

//   const isVideo = (url: string) => /\.(mp4|webm|ogg|mov|m4v)$/i.test(url);

//   return (
//     <div className="mb-8 relative group/carousel">
//       <div className="max-w-7xl mx-auto px-4 lg:px-0 mb-4 flex justify-between items-end">
//         <h2 className="text-white font-bold text-xl">Popular Events</h2>
        
//         <div className="hidden md:flex items-center gap-2">
//           <button 
//             onClick={() => scroll('left')} 
//             className="p-2 bg-[#1a1a1a] text-white rounded-full hover:bg-[#4ade80] hover:text-black transition-colors"
//           >
//             <ChevronLeft className="w-5 h-5" />
//           </button>
//           <button 
//             onClick={() => scroll('right')} 
//             className="p-2 bg-[#1a1a1a] text-white rounded-full hover:bg-[#4ade80] hover:text-black transition-colors"
//           >
//             <ChevronRight className="w-5 h-5" />
//           </button>
//         </div>
//       </div>
      
//       <div 
//         ref={scrollRef}
//         onMouseEnter={handleMouseEnter}
//         onMouseLeave={handleMouseLeave}
//         onTouchStart={handleTouchStart}
//         onTouchEnd={handleTouchEnd}
//         className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide gap-0 md:gap-6 md:px-4 lg:px-0"
//         style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
//       >
//         {/* 🚨 RENDER LOOPED EVENTS (Includes the Clone) 🚨 */}
//         {loopedEvents.map((event, index) => {
//           const venue = event.venueData;
//           const venueSlug = venue?.slug || '#';
          
//           const capacity = venue ? (venue.displayCapacity || 0) : 0;
//           const rating = venue ? (venue.realRating || 0) : 0;
//           const reviewCount = venue ? (venue.realReviewCount || 0) : 0;

//           return (
//             <div 
//               key={`${event.id}-${index}`} // Ensure unique keys for clone
//               className="flex-none w-screen md:w-full snap-center flex flex-col md:flex-row md:h-[400px]"
//             >
              
//               {/* MEDIA SECTION */}
//               <Link 
//                 href={`/venue/${venueSlug}`}
//                 className="w-full md:w-[60%] h-64 md:h-full relative md:rounded-2xl overflow-hidden flex-shrink-0 border-b border-white/10 md:border md:border-white/10 block group"
//               >
//                 {isVideo(event.mediaUrl) ? (
//                   <video 
//                     src={event.mediaUrl} 
//                     autoPlay 
//                     loop 
//                     muted 
//                     playsInline 
//                     className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
//                   />
//                 ) : (
//                   <Image 
//                     src={event.mediaUrl} 
//                     alt={event.title || 'Event Media'} 
//                     fill
//                     className="object-cover group-hover:scale-105 transition-transform duration-500"
//                     sizes="(max-width: 768px) 100vw, 60vw"
//                   />
//                 )}

//                 {(event.title || event.subtitle) && (
//                   <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent p-6 flex flex-col justify-end pointer-events-none">
//                     {event.title && (
//                       <h3 className="text-white font-black text-4xl md:text-6xl italic tracking-tighter drop-shadow-xl">
//                         {event.title}
//                       </h3>
//                     )}
//                     {event.subtitle && (
//                       <p className="text-gray-200 text-sm md:text-lg font-medium mt-1 drop-shadow-md">
//                         {event.subtitle}
//                       </p>
//                     )}
//                   </div>
//                 )}
//               </Link>

//               {/* INFO SECTION */}
//               <Link 
//                 href={`/venue/${venueSlug}`}
//                 className="w-full md:w-[40%] bg-[#141414] md:rounded-2xl p-5 md:p-6 md:border md:border-white/5 flex flex-col md:h-full hover:bg-[#1a1a1a] transition-colors group"
//               >
                
//                 <div className="flex-shrink-0 mb-4">
//                   <h4 className="text-white font-bold text-xl md:text-2xl leading-tight group-hover:text-[#4ade80] transition-colors">
//                     {event.eventName}
//                   </h4>
//                   <div className="mt-2 space-y-1">
//                     <p className="text-gray-400 text-sm truncate w-full">
//                       {venue ? venue.name : 'Venue TBD'} • {venue ? venue.location : 'Location TBD'}
//                     </p>
//                     <p className="text-[#4ade80] text-xs font-bold tracking-wide uppercase">
//                       {event.dates}
//                     </p>
//                   </div>
//                 </div>

//                 <div className="hidden md:grid grid-cols-2 grid-rows-2 gap-2 w-full flex-grow max-h-[200px] overflow-hidden rounded-lg">
//                   {event.highlights && event.highlights.length > 0 ? (
//                     event.highlights.map((img: string, idx: number) => (
//                       <div key={idx} className="relative w-full h-full overflow-hidden">
//                         <Image 
//                           src={img} 
//                           alt="Event Highlight" 
//                           fill
//                           className="object-cover group-hover:scale-110 transition-transform duration-500"
//                           sizes="(max-width: 768px) 100vw, 20vw"
//                         />
//                       </div>
//                     ))
//                   ) : (
//                     <div className="col-span-2 row-span-2 flex items-center justify-center text-gray-600 text-sm">
//                       No highlights available
//                     </div>
//                   )}
//                 </div>

//                 <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10 flex-shrink-0">
//                   <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
//                     <Armchair className="w-4 h-4 text-gray-400" />
//                     <span className="text-white text-xs md:text-sm font-bold">
//                       {formatExactNumber(capacity)}
//                     </span>
//                   </div>
                  
//                   <div className="flex items-center gap-2">
//                     <div className="flex">
//                       {[...Array(5)].map((_, i) => (
//                         <Star key={i} className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-600'}`} />
//                       ))}
//                     </div>
//                     <span className="text-gray-400 text-xs">
//                       ({formatCompactNumber(reviewCount)})
//                     </span>
//                   </div>
//                 </div>
//               </Link>

//             </div>
//           );
//         })}
//       </div>
//     </div>
//   );
// }

"use client";

import { useState, useEffect, useRef } from 'react';
import { Armchair, Star, ChevronLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { formatCompactNumber, formatExactNumber } from '@/lib/formatNumber';

export default function SuperHeroCarousel({ events }: { events: any[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const touchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const autoScrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [isInteracting, setIsInteracting] = useState(false);
  
  const [showMobileButtons, setShowMobileButtons] = useState(false);
  const mobileBtnTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const loopedEvents = events.length > 0 ? [...events, { ...events[0], isClone: true }] : [];

  const startAutoScroll = () => {
    if (isInteracting) return;
    if (autoScrollTimeoutRef.current) clearTimeout(autoScrollTimeoutRef.current);

    autoScrollTimeoutRef.current = setTimeout(() => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        
        if (scrollLeft >= (scrollWidth - clientWidth - 10)) {
          scrollRef.current.scrollTo({ left: 0, behavior: 'instant' });
          setTimeout(() => {
            if (scrollRef.current) {
              scrollRef.current.scrollBy({ left: scrollRef.current.clientWidth, behavior: 'smooth' });
              startAutoScroll();
            }
          }, 50);
        } else {
          scrollRef.current.scrollBy({ left: clientWidth, behavior: 'smooth' });
          startAutoScroll();
        }
      }
    }, 6000);
  };

  useEffect(() => {
    startAutoScroll();
    return () => {
      if (autoScrollTimeoutRef.current) clearTimeout(autoScrollTimeoutRef.current);
      if (mobileBtnTimeoutRef.current) clearTimeout(mobileBtnTimeoutRef.current);
    };
  }, [isInteracting, events.length]);

  const handleMouseEnter = () => {
    setIsInteracting(true);
    if (autoScrollTimeoutRef.current) clearTimeout(autoScrollTimeoutRef.current);
  };
  
  const handleMouseLeave = () => {
    setIsInteracting(false);
    startAutoScroll();
  };
  
  const handleTouchStart = () => {
    setIsInteracting(true);
    setShowMobileButtons(true);
    if (mobileBtnTimeoutRef.current) clearTimeout(mobileBtnTimeoutRef.current);
    if (touchTimeoutRef.current) clearTimeout(touchTimeoutRef.current);
    if (autoScrollTimeoutRef.current) clearTimeout(autoScrollTimeoutRef.current);
  };
  
  const handleTouchEnd = () => {
    if (touchTimeoutRef.current) clearTimeout(touchTimeoutRef.current);
    
    if (mobileBtnTimeoutRef.current) clearTimeout(mobileBtnTimeoutRef.current);
    mobileBtnTimeoutRef.current = setTimeout(() => setShowMobileButtons(false), 2000);

    touchTimeoutRef.current = setTimeout(() => {
      setIsInteracting(false);
      startAutoScroll();
    }, 5000);
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const { clientWidth, scrollLeft, scrollWidth } = scrollRef.current;
      
      if (direction === 'right') {
        if (scrollLeft >= (scrollWidth - clientWidth - 10)) {
          scrollRef.current.scrollTo({ left: 0, behavior: 'instant' });
          setTimeout(() => {
            if (scrollRef.current) scrollRef.current.scrollBy({ left: clientWidth, behavior: 'smooth' });
          }, 50);
        } else {
          scrollRef.current.scrollBy({ left: clientWidth, behavior: 'smooth' });
        }
      } else {
        if (scrollLeft <= 10) {
          scrollRef.current.scrollTo({ left: scrollWidth - clientWidth, behavior: 'instant' });
          setTimeout(() => {
            if (scrollRef.current) scrollRef.current.scrollBy({ left: -clientWidth, behavior: 'smooth' });
          }, 50);
        } else {
          scrollRef.current.scrollBy({ left: -clientWidth, behavior: 'smooth' });
        }
      }
    }
  };

  const isVideo = (url: string) => /\.(mp4|webm|ogg|mov|m4v)$/i.test(url);

  return (
    <div className="mb-8 relative group/carousel">
      <div className="max-w-7xl mx-auto px-4 lg:px-0 mb-4 flex justify-between items-end">
        <h2 className="text-white font-bold text-xl">Popular Events</h2>
      </div>
      
      <div className="relative max-w-7xl mx-auto">
        
        {/* 🚨 MOBILE BUTTONS (Overlay on top of carousel) 🚨 */}
        {/* We place them in a container that is exactly the height of the mobile media area (h-64) */}
        <div className="md:hidden absolute top-0 left-0 w-full h-64 pointer-events-none z-30">
          <button 
            onClick={(e) => { e.preventDefault(); scroll('left'); }} 
            className={`
              absolute left-1 top-1/2 -translate-y-1/2 p-2 pointer-events-auto
              bg-black/50 backdrop-blur-md rounded-full text-white transition-opacity duration-300
              ${showMobileButtons ? 'opacity-100' : 'opacity-0'}
            `}
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button 
            onClick={(e) => { e.preventDefault(); scroll('right'); }} 
            className={`
              absolute right-1 top-1/2 -translate-y-1/2 p-2 pointer-events-auto
              bg-black/50 backdrop-blur-md rounded-full text-white transition-opacity duration-300
              ${showMobileButtons ? 'opacity-100' : 'opacity-0'}
            `}
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>

        <div 
          ref={scrollRef}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide gap-0 md:gap-6 md:px-4 lg:px-0"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {loopedEvents.map((event, index) => {
            const venue = event.venueData;
            const venueSlug = venue?.slug || '#';
            
            const capacity = venue ? (venue.displayCapacity || 0) : 0;
            const rating = venue ? (venue.realRating || 0) : 0;
            const reviewCount = venue ? (venue.realReviewCount || 0) : 0;

            return (
              <div 
                key={`${event.id}-${index}`} 
                className="flex-none w-screen md:w-full snap-center flex flex-col md:flex-row md:h-[400px]"
              >
                {/* MEDIA SECTION */}
                <Link 
                  href={`/venue/${venueSlug}`}
                  className="w-full md:w-[60%] h-64 md:h-full relative md:rounded-2xl overflow-hidden flex-shrink-0 border-b border-white/10 md:border md:border-white/10 block group"
                >
                  {isVideo(event.mediaUrl) ? (
                    <video src={event.mediaUrl} autoPlay loop muted playsInline className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <Image src={event.mediaUrl} alt={event.title || 'Event Media'} fill className="object-cover group-hover:scale-105 transition-transform duration-500" sizes="(max-width: 768px) 100vw, 60vw" />
                  )}

                  {(event.title || event.subtitle) && (
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent p-6 flex flex-col justify-end pointer-events-none">
                      {event.title && <h3 className="text-white font-black text-4xl md:text-6xl italic tracking-tighter drop-shadow-xl">{event.title}</h3>}
                      {event.subtitle && <p className="text-gray-200 text-sm md:text-lg font-medium mt-1 drop-shadow-md">{event.subtitle}</p>}
                    </div>
                  )}
                </Link>

                {/* INFO SECTION */}
                <Link 
                  href={`/venue/${venueSlug}`}
                  className="w-full md:w-[40%] bg-[#141414] md:rounded-2xl p-5 md:p-6 md:border md:border-white/5 flex flex-col md:h-full hover:bg-[#1a1a1a] transition-colors group"
                >
                  <div className="flex-shrink-0 mb-4">
                    <h4 className="text-white font-bold text-xl md:text-2xl leading-tight group-hover:text-[#4ade80] transition-colors">{event.eventName}</h4>
                    <div className="mt-2 space-y-1">
                      <p className="text-gray-400 text-sm truncate w-full">{venue ? venue.name : 'Venue TBD'} • {venue ? venue.location : 'Location TBD'}</p>
                      <p className="text-[#4ade80] text-xs font-bold tracking-wide uppercase">{event.dates}</p>
                    </div>
                  </div>

                  <div className="hidden md:grid grid-cols-2 grid-rows-2 gap-2 w-full flex-grow max-h-[200px] overflow-hidden rounded-lg">
                    {event.highlights && event.highlights.length > 0 ? (
                      event.highlights.map((img: string, idx: number) => (
                        <div key={idx} className="relative w-full h-full overflow-hidden">
                          <Image src={img} alt="Event Highlight" fill className="object-cover group-hover:scale-110 transition-transform duration-500" sizes="(max-width: 768px) 100vw, 20vw" />
                        </div>
                      ))
                    ) : (
                      <div className="col-span-2 row-span-2 flex items-center justify-center text-gray-600 text-sm">No highlights available</div>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10 flex-shrink-0">
                    <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                      <Armchair className="w-4 h-4 text-gray-400" />
                      <span className="text-white text-xs md:text-sm font-bold">{formatExactNumber(capacity)}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <div className="flex">
                        {[...Array(5)].map((_, i) => (
                          <Star key={i} className={`w-4 h-4 ${i < Math.floor(rating) ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-600'}`} />
                        ))}
                      </div>
                      <span className="text-gray-400 text-xs">({formatCompactNumber(reviewCount)})</span>
                    </div>
                  </div>
                </Link>
              </div>
            );
          })}
        </div>

        {/* 🚨 DESKTOP BUTTONS 🚨 */}
        <button 
          onClick={() => scroll('left')} 
          className="hidden md:block absolute top-1/2 -translate-y-1/2 z-20 p-3 bg-black/50 backdrop-blur-md rounded-full text-white hover:bg-black/80 transition-all left-2 opacity-0 group-hover/carousel:opacity-100"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button 
          onClick={() => scroll('right')} 
          className="hidden md:block absolute top-1/2 -translate-y-1/2 z-20 p-3 bg-black/50 backdrop-blur-md rounded-full text-white hover:bg-black/80 transition-all right-2 opacity-0 group-hover/carousel:opacity-100"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

      </div>
    </div>
  );
}