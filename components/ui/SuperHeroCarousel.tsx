"use client";

import { useState, useEffect, useRef } from 'react';
import { Armchair, Star } from 'lucide-react';

const upcomingEvents = [
  {
    id: 'sh1',
    title: 'FORMULA 1',
    subtitle: 'Imola Ignores: Precision, Passion, and Pure Speed',
    eventName: 'Emilia-Romagna Grand Prix',
    venueName: 'Autodromo Enzo e Dino Ferrari',
    location: 'Imola, Italy',
    dates: 'May 15 - May 17, 2026',
    capacity: '14,157',
    rating: 4,
    totalRatings: '171k',
    mainImage: 'https://images.unsplash.com/photo-1541343672885-9be56236302a?q=80&w=1200&auto=format&fit=crop',
    highlights: [
      'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?q=80&w=400&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1504215680905-2900332972c5?q=80&w=400&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1532330393533-44388040abc9?q=80&w=400&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1549479196-693131f7f4bb?q=80&w=400&auto=format&fit=crop',
    ]
  },
  {
    id: 'sh2',
    title: 'NBA FINALS',
    subtitle: 'The Ultimate Showdown',
    eventName: 'NBA Finals Game 7',
    venueName: 'TD Garden',
    location: 'Boston, MA',
    dates: 'June 18, 2026',
    capacity: '19,156',
    rating: 5,
    totalRatings: '250k',
    mainImage: 'https://images.unsplash.com/photo-1504450758481-7338eba7524a?q=80&w=1200&auto=format&fit=crop',
    highlights: [
      'https://images.unsplash.com/photo-1519861531473-9200262188bf?q=80&w=400&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=400&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1518063319789-7217e6706b04?q=80&w=400&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1505666287802-931dc83948e9?q=80&w=400&auto=format&fit=crop',
    ]
  }
];

export default function SuperHeroCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        if (scrollLeft + clientWidth >= scrollWidth - 10) {
          scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          scrollRef.current.scrollBy({ left: clientWidth, behavior: 'smooth' });
        }
      }
    }, 6000);
    return () => clearInterval(timer);
  }, [isHovered]);

  return (
    <div className="mb-8">
      <div className="max-w-7xl mx-auto px-4 md:px-0 mb-4">
        <h2 className="text-white font-bold text-xl">Upcoming Events</h2>
      </div>
      
      <div 
        ref={scrollRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide gap-0 md:gap-6"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {upcomingEvents.map((event) => (
          <div 
            key={event.id} 
            className="flex-none w-screen md:w-full snap-center flex flex-col md:flex-row md:h-[400px]"
          >
            
            {/* LEFT SIDE: Media Card */}
            <div className="w-full md:w-[60%] h-64 md:h-full relative md:rounded-2xl overflow-hidden flex-shrink-0 border-b border-white/10 md:border md:border-white/10">
              <img 
                src={event.mainImage} 
                alt={event.title} 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent p-6 flex flex-col justify-end">
                <h3 className="text-white font-black text-4xl md:text-6xl italic tracking-tighter drop-shadow-xl">
                  {event.title}
                </h3>
                <p className="text-gray-200 text-sm md:text-lg font-medium mt-1 drop-shadow-md">
                  {event.subtitle}
                </p>
              </div>
            </div>

            {/* RIGHT SIDE: Info Card */}
            <div className="w-full md:w-[40%] bg-[#141414] md:rounded-2xl p-5 md:p-6 md:border md:border-white/5 flex flex-col md:h-full">
              
              {/* Top Section: Text (Locked at top) */}
              <div className="flex-shrink-0 mb-4">
                <h4 className="text-white font-bold text-xl md:text-2xl leading-tight">
                  {event.eventName}
                </h4>
                <div className="mt-2 space-y-1">
                  <p className="text-gray-400 text-sm truncate w-full">
                    {event.venueName} • {event.location}
                  </p>
                  <p className="text-[#4ade80] text-xs font-bold tracking-wide uppercase">
                    {event.dates}
                  </p>
                </div>
              </div>

              {/* Middle Section: Highlights (Grid ensures all 4 are perfectly equal) */}
              <div className="hidden md:grid grid-cols-2 grid-rows-2 gap-2 w-full flex-grow max-h-[280px] overflow-hidden">
                {event.highlights.map((img, idx) => (
                  <div key={idx} className="relative w-full h-full rounded-lg overflow-hidden">
                    <img src={img} alt="Highlight" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>

              {/* Bottom Section: Stats (Locked at bottom) */}
              <div className="flex items-center justify-between mt-auto pt-4 border-t border-white/10 flex-shrink-0">
                <div className="flex items-center gap-2 bg-white/5 px-3 py-1.5 rounded-lg">
                  <Armchair className="w-4 h-4 text-gray-400" />
                  <span className="text-white text-xs md:text-sm font-bold">{event.capacity}</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className={`w-4 h-4 ${i < event.rating ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-600'}`} />
                    ))}
                  </div>
                  <span className="text-gray-400 text-xs">({event.totalRatings})</span>
                </div>
              </div>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}