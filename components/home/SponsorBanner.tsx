import Link from 'next/link';

export interface AdWidgetItem {
  title: string;
  description: string;
  image: string;
  buttonLabel: string;
  buttonLink: string;
  enabled: boolean;
}

export default function SponsorBanner({ banner }: { banner: AdWidgetItem }) {
  if (!banner || !banner.image) return null;

  return (
    <div className="w-full my-6 bg-[#0f0f0f]">
      
      <div className="relative w-full overflow-hidden h-32 md:h-40 rounded-none">
        
        <img 
          src={banner.image} 
          alt={banner.title} 
          className="w-full h-full object-cover opacity-40"
        />
        
        <div className="absolute inset-0 flex flex-col justify-center items-center bg-black/60">
          <h3 className="text-white font-bold text-lg md:text-2xl">{banner.title}</h3>
          <p className="text-[#4ade80] font-bold text-sm md:text-base">{banner.description}</p>
          <Link
            href={banner.buttonLink || '#'}
            className="mt-2 bg-[#4ade80] text-black text-xs font-bold px-6 py-1.5 rounded-full hover:bg-green-400 transition-colors"
          >
            {banner.buttonLabel || 'CLAIM BONUS'}
          </Link>
        </div>
      </div>
    </div>
  );
}