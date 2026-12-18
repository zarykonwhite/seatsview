"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Search, MapPin, Loader2, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface SearchBarProps {
  isMobile?: boolean;
  onClose?: () => void;
}

export default function SearchBar({ isMobile = false, onClose }: SearchBarProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isMobile) return;
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isMobile]);

  useEffect(() => {
    if (query.trim() === '') {
      setResults([]);
      setIsOpen(false);
      return;
    }

    // 🚨 OPEN DROPDOWN AS SOON AS USER TYPES
    setIsOpen(true);

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        if (data.success) {
          setResults(data.data);
        }
      } catch (err) {
        console.error("Search failed", err);
      } finally {
        setIsLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query)}`);
      if (onClose) onClose();
      setIsOpen(false);
    }
  };

  return (
    <div className={`relative ${isMobile ? 'w-full' : 'w-full max-w-xl'}`} ref={dropdownRef}>
      <form onSubmit={handleSubmit} className="relative">
        <input
          type="text"
          placeholder="Search for venues, stadiums, or cities..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          autoFocus={isMobile}
          className="w-full bg-[#1a1a1a] text-sm md:text-base text-white px-4 py-2 md:py-2.5 rounded-xl focus:outline-none focus:ring-1 focus:ring-[#4ade80] transition-all border border-white/5"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
          {isLoading ? (
            <Loader2 className="text-gray-400 w-5 h-5 animate-spin" />
          ) : (
            <Search className="text-gray-400 w-5 h-5" />
          )}
        </div>
      </form>

      {/* 🚨 DROPDOWN NOW VISIBLE BECAUSE isOpen IS TRUE */}
      {isOpen && query.trim() !== '' && (
        <div className={`${isMobile ? 'relative mt-2' : 'absolute top-full mt-2'} left-0 w-full bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden z-50`}>
          {results.length > 0 ? (
            <div className="max-h-80 overflow-y-auto py-1">
              {results.map((venue) => (
                <Link
                  key={venue._id}
                  href={`/venue/${venue.slug}`}
                  onClick={() => { if (onClose) onClose(); setIsOpen(false); }}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-[#4ade80]/10 transition-colors group"
                >
                  <div className="w-10 h-10 rounded-lg overflow-hidden flex-shrink-0 bg-black">
                    <img src={venue.imageUrl} alt={venue.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-white text-sm font-bold truncate group-hover:text-[#4ade80] transition-colors">{venue.name}</h4>
                    <p className="text-gray-500 text-xs flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3" /> {venue.location}
                    </p>
                  </div>
                </Link>
              ))}
              
              <button
                onClick={handleSubmit}
                className="w-full flex items-center justify-between px-4 py-3 bg-[#141414] border-t border-white/5 text-[#4ade80] text-sm font-bold hover:bg-[#4ade80]/10 transition-colors"
              >
                <span>View all results for "{query}"</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ) : (
            !isLoading && (
              <div className="px-4 py-8 text-center text-gray-500 text-sm">
                No venues found for "{query}"
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
}