"use client";

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Armchair, Star, Search as SearchIcon } from 'lucide-react';
import { formatCompactNumber, formatExactNumber } from '@/lib/formatNumber';

export default function SearchResults({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [results, setResults] = useState<any[]>([]);
  const [query, setQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchResults() {
      const params = await searchParams;
      const q = params.q || '';
      setQuery(q);

      if (!q) {
        setIsLoading(false);
        return;
      }

      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        if (data.success) {
          setResults(data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchResults();
  }, [searchParams]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-gray-500">
        <div className="w-10 h-10 border-4 border-[#4ade80] border-t-transparent rounded-full animate-spin mb-4"></div>
        <p>Searching the database...</p>
      </div>
    );
  }

  if (!query) {
    return (
      <div className="flex flex-col items-center justify-center py-32 text-gray-500">
        <SearchIcon className="w-12 h-12 mb-4 opacity-50" />
        <h2 className="text-white font-bold text-xl mb-2">Search SeatsView</h2>
        <p>Type a venue name or city in the search bar above.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 pt-8">
      <h1 className="text-white font-bold text-2xl mb-2">
        Search Results for <span className="text-[#4ade80]">"{query}"</span>
      </h1>
      <p className="text-gray-400 text-sm mb-8">{results.length} venues found</p>

      {results.length === 0 ? (
        <div className="text-center py-20 bg-[#141414] rounded-2xl border border-white/5">
          <SearchIcon className="w-12 h-12 text-gray-600 mx-auto mb-4" />
          <h3 className="text-white font-bold text-lg mb-2">No results found</h3>
          <p className="text-gray-500 text-sm mb-6">Try searching for a different city or venue name.</p>
          <Link href="/" className="inline-block bg-[#4ade80] text-black font-bold px-6 py-2 rounded-lg hover:bg-green-400 transition-colors">
            Go back home
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {results.map((venue) => (
            <Link 
              key={venue._id} 
              href={`/venue/${venue.slug}`}
              className="group bg-[#141414] rounded-2xl overflow-hidden border border-white/5 hover:border-[#4ade80]/50 transition-all"
            >
              <div className="relative h-48 w-full">
                <Image 
                  src={venue.imageUrl} 
                  alt={venue.name} 
                  fill 
                  className="object-cover group-hover:scale-105 transition-transform duration-500" 
                />
              </div>
              <div className="p-4">
                <h3 className="text-white font-bold text-lg group-hover:text-[#4ade80] transition-colors truncate">
                  {venue.name}
                </h3>
                <p className="text-gray-400 text-sm truncate flex items-center gap-1 mt-1">
                  <MapPin className="w-3 h-3" /> {venue.location}
                </p>
                <div className="flex items-center justify-between mt-4 pt-4 border-t border-white/5">
                  <div className="flex items-center gap-1">
                    <Armchair className="w-3 h-3 text-gray-500" />
                    {/* 🚨 FIXED: Added || 0 fallback */}
                    <span className="text-gray-300 text-xs">{formatExactNumber(venue.displayCapacity || 0)}</span>
                  </div>
                  
                  <div className="flex items-center gap-1.5">
                    <span className="text-gray-400 text-[10px]">
                      {/* 🚨 FIXED: Added || 0 fallback */}
                      ({formatCompactNumber(venue.realReviewCount || 0)})
                    </span>
                    <div className="flex items-center gap-0.5">
                      <Star className={`w-3 h-3 ${(venue.realRating || 0) > 0 ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-600'}`} />
                      {/* 🚨 FIXED: Added || 0 fallback */}
                      <span className="text-gray-300 text-xs font-bold">{(venue.realRating || 0).toFixed(1)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}