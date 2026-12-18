import { Banner } from '@/types';

export default function SponsorBanner({ banner }: { banner: Banner }) {
  return (
    // 🚨 Container uses the exact website background color
    <div className="w-full my-6 bg-[#0f0f0f]">
      
      {/* 🚨 Removed the bright border, now blends seamlessly */}
      <div className="relative w-full overflow-hidden h-32 md:h-40 rounded-none">
        
        <img 
          src={banner.image} 
          alt={banner.title} 
          className="w-full h-full object-cover opacity-40" // Lowered opacity slightly so it feels darker
        />
        
        <div className="absolute inset-0 flex flex-col justify-center items-center bg-black/60">
          <span className="text-gray-400 text-xs font-bold tracking-widest uppercase mb-1">{banner.title}</span>
          <h3 className="text-white font-bold text-lg md:text-2xl">{banner.title}</h3>
          <p className="text-[#4ade80] font-bold text-sm md:text-base">{banner.description}</p>
          <button className="mt-2 bg-[#4ade80] text-black text-xs font-bold px-6 py-1.5 rounded-full hover:bg-green-400 transition-colors">
            CLAIM BONUS
          </button>
        </div>
      </div>
    </div>
  );
}