import { Search } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import Menu from './Menu';

export default function Header() {
  return (
    <header className="sticky top-0 z-50 bg-[#0f0f0f] border-b border-white/5">
      {/* Matched padding to the main content exactly: px-4 md:px-0 */}
      <div className="max-w-7xl mx-auto px-4 md:px-0 h-16 md:h-20 flex items-center justify-between gap-4 relative">
        
        {/* LOGO WITH GLOW EFFECT */}
        <Link 
          href="/" 
          className="flex-shrink-0 flex items-center h-full pr-2 rounded-lg transition-all duration-300 hover:bg-white/5 hover:shadow-[0_0_15px_rgba(74,222,128,0.15)]"
        >
          <Image 
            src="/images/branding/seatsview-logo222.png" 
            alt="SeatsView Logo" 
            width={200} 
            height={50} 
            className="h-8 md:h-10 w-auto object-contain"
            priority 
          />
        </Link>
        
        {/* SEARCH BAR & MOBILE ICON */}
        <div className="flex-1 flex justify-end md:justify-center items-center mx-2 md:mx-0">
          
          <button className="md:hidden text-gray-400 hover:text-[#4ade80] p-2 rounded-full transition-all duration-300 hover:bg-white/5 hover:shadow-[0_0_15px_rgba(74,222,128,0.15)]">
            <Search className="w-6 h-6" />
          </button>

          <div className="hidden md:block relative w-full max-w-md lg:max-w-xl rounded-xl transition-all duration-300 hover:shadow-[0_0_15px_rgba(74,222,128,0.15)]">
            <input
              type="text"
              placeholder="Search for Venue..."
              className="w-full bg-[#1a1a1a] text-sm md:text-base text-white px-4 py-2 md:py-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4ade80] transition-all border border-white/5"
            />
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
          </div>
          
        </div>

        <Menu />

      </div>
    </header>
  );
}