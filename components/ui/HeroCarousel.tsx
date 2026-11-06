"use client";
import { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Banner } from '@/types';

export default function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  useEffect(() => {
    if (scrollRef.current) {
      const scrollAmount = scrollRef.current.offsetWidth * currentIndex;
      scrollRef.current.scrollTo({ left: scrollAmount, behavior: 'smooth' });
    }
  }, [currentIndex]);

  const scroll = (direction: 'left' | 'right') => {
    if (direction === 'left') {
      setCurrentIndex((prev) => (prev === 0 ? banners.length - 1 : prev - 1));
    } else {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }
  };

  return (
    <div className="relative w-full overflow-hidden mt-2">
      <div 
        ref={scrollRef}
        className="flex overflow-x-auto snap-x snap-mandatory scrollbar-hide gap-4 px-0 md:px-4 py-3" 
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        onScroll={(e) => {
          const scrollLeft = e.currentTarget.scrollLeft;
          const width = e.currentTarget.offsetWidth;
          const index = Math.round(scrollLeft / width);
          if (index !== currentIndex) setCurrentIndex(index);
        }}
      >
        {banners.map((banner) => (
          <div 
            key={banner.id} 
            // CHANGED HERE: w-full on mobile, w-[48%] on desktop to show exactly 2 side-by-side
            className="group relative flex-none w-full md:w-[48%] snap-center md:snap-start md:rounded-2xl overflow-hidden border-2 border-transparent transition-all duration-300 hover:border-[#4ade80] hover:shadow-[0_0_20px_rgba(74,222,128,0.3),0_0_10px_rgba(74,222,128,0.2)]"
          >
            <img src={banner.image} alt={banner.title} className="w-full h-48 md:h-64 object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/80 to-transparent p-6 flex flex-col justify-center">
              <h2 className="text-white font-bold text-xl md:text-3xl">{banner.title}</h2>
              <p className="text-[#4ade80] font-semibold mt-1 text-sm md:text-lg">{banner.description}</p>
              <button className="bg-white text-black text-xs font-bold px-4 py-2 rounded-md mt-4 w-max hover:bg-[#4ade80] transition-colors">
                JOIN NOW
              </button>
            </div>
          </div>
        ))}
      </div>
      
      {/* Desktop Arrows (Moved slightly inward so they don't overlap the banners) */}
      <button onClick={() => scroll('left')} className="hidden md:flex absolute left-8 top-1/2 -translate-y-1/2 bg-black/50 p-2 rounded-full text-white hover:bg-[#4ade80] hover:text-black transition-all">
        <ChevronLeft />
      </button>
      <button onClick={() => scroll('right')} className="hidden md:flex absolute right-8 top-1/2 -translate-y-1/2 bg-black/50 p-2 rounded-full text-white hover:bg-[#4ade80] hover:text-black transition-all">
        <ChevronRight />
      </button>
    </div>
  );
}