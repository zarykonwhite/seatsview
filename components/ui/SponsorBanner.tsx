import { Banner } from '@/types';

export default function SponsorBanner({ banner }: { banner: Banner }) {
  return (
    <div className="px-4 my-6">
      <div className="relative w-full rounded-2xl overflow-hidden h-32 md:h-40">
        <img src={banner.image} alt={banner.title} className="w-full h-full object-cover opacity-70" />
        <div className="absolute inset-0 flex flex-col justify-center items-center bg-black/40">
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