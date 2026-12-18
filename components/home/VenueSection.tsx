"use client";
import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import VenueCard from '@/components/venue/VenueCard'; // <-- UPDATED IMPORT

export default function VenueSection({ title, venues }: { title: string; venues: any[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="mt-8 px-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-white font-bold text-xl">{title}</h2>
        <div className="hidden md:flex items-center gap-2">
          <button onClick={() => scroll('left')} className="p-1.5 bg-[#1a1a1a] text-white rounded-full hover:bg-[#2a2a2a] transition-colors">
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button onClick={() => scroll('right')} className="p-1.5 bg-[#1a1a1a] text-white rounded-full hover:bg-[#2a2a2a] transition-colors">
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-4"
        style={{ 
          scrollbarWidth: 'none', 
          msOverflowStyle: 'none',
          scrollBehavior: 'smooth',
          WebkitOverflowScrolling: 'touch'
        }}
      >
        {venues.map((venue) => (
          <VenueCard key={venue._id || venue.id} venue={venue} />
        ))}
      </div>
    </section>
  );
}