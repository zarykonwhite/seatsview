import { Eye, Armchair, Heart, Star } from 'lucide-react';
import { Venue } from '@/types';

export default function VenueCard({ venue }: { venue: Venue }) {
  return (
    // Upgraded: border-2, and dual-layered glow shadows
    <div className="group relative flex-none w-[75vw] md:w-[300px] snap-start cursor-pointer rounded-2xl border-2 border-transparent transition-all duration-300 hover:border-[#4ade80] hover:shadow-[0_0_20px_rgba(74,222,128,0.3),0_0_10px_rgba(74,222,128,0.2)]">
      
      <div className="relative w-full h-48 md:h-56 rounded-[14px] overflow-hidden">
        <img src={venue.image} alt={venue.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        
        <div className="absolute top-0 left-0 w-full p-4 bg-gradient-to-b from-black/80 to-transparent">
          <h3 className="text-white font-bold text-lg leading-tight">{venue.name}</h3>
          <p className="text-gray-300 text-xs mt-1">{venue.location}</p>
        </div>

        <div className="absolute top-4 right-4 flex items-center gap-1 bg-black/50 backdrop-blur-md px-2 py-1 rounded-full">
          <Heart className="w-3 h-3 text-white fill-white" />
          <span className="text-white text-[10px] font-medium">{venue.likes}</span>
        </div>

        <div className="absolute bottom-0 left-0 w-full p-3 bg-gradient-to-t from-black/90 to-transparent flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 bg-[#4ade80]/20 px-2 py-1 rounded-md">
              <Eye className="w-3 h-3 text-[#4ade80]" />
              <span className="text-[#4ade80] text-[10px] font-bold">{venue.views}</span>
            </div>
            <div className="flex items-center gap-1">
              <Armchair className="w-3 h-3 text-gray-400" />
              <span className="text-white text-[10px] font-medium">{venue.capacity}</span>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <span className="text-gray-300 text-[10px] mr-1">({venue.likes})</span>
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`w-3 h-3 ${i < venue.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-500'}`} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}