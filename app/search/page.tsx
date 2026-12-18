import Header from '@/components/ui/Header';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import Link from 'next/link';
import Image from 'next/image';
import { MapPin, Armchair, Star } from 'lucide-react';
import { formatCompactNumber, formatExactNumber } from '@/lib/formatNumber';
import { getVenuesWithStats } from '@/lib/venueUtils';
import { Suspense } from 'react';

// Create a client component for the actual results
import SearchResults from '@/components/ui/SearchResults';

export const dynamic = 'force-dynamic';

export default function SearchPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />
      <Suspense fallback={<div className="text-center text-white py-20">Loading...</div>}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </main>
  );
}