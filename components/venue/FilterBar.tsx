"use client";

import { useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface FilterBarProps {
  sortBy: 'latest' | 'likes' | 'comments';
  setSortBy: (val: 'latest' | 'likes' | 'comments') => void;
  events: string[];
  selectedEvent: string;
  setSelectedEvent: (val: string) => void;
}

export default function FilterBar({ sortBy, setSortBy, events, selectedEvent, setSelectedEvent }: FilterBarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');

  const filteredEvents = events.filter(e => e.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3 mb-6 bg-[#141414] p-3 rounded-2xl border border-white/5">
      
      {/* Sort Buttons */}
      {/* 🚨 FIXED: Changed hide-scrollbar to scrollbar-hide */}
      <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-hide">
        <button onClick={() => setSortBy('latest')} className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${sortBy === 'latest' ? 'bg-[#4ade80] text-black' : 'bg-[#1a1a1a] text-gray-400 hover:text-white'}`}>Latest</button>
        <button onClick={() => setSortBy('likes')} className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${sortBy === 'likes' ? 'bg-[#4ade80] text-black' : 'bg-[#1a1a1a] text-gray-400 hover:text-white'}`}>Most Liked</button>
        <button onClick={() => setSortBy('comments')} className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors ${sortBy === 'comments' ? 'bg-[#4ade80] text-black' : 'bg-[#1a1a1a] text-gray-400 hover:text-white'}`}>Most Commented</button>
      </div>

      {/* Event Dropdown */}
      <div className="relative w-full md:w-64 z-50">
        <button onClick={() => setIsOpen(!isOpen)} className="w-full flex items-center justify-between bg-[#1a1a1a] text-white text-sm rounded-xl px-4 py-2.5 border border-white/5">
          <span className="truncate">{selectedEvent || 'Filter by Event'}</span>
          <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
        </button>
        <AnimatePresence>
          {isOpen && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="absolute top-full right-0 w-full mt-2 bg-[#1a1a1a] border border-white/10 rounded-xl shadow-2xl overflow-hidden">
              <div className="relative p-2 border-b border-white/5">
                <input type="text" placeholder="Search events..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full bg-[#0f0f0f] text-white text-xs rounded-lg pl-8 pr-3 py-2 focus:outline-none" />
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 w-3.5 h-3.5" />
              </div>
              <div className="max-h-48 overflow-y-auto">
                <button onClick={() => { setSelectedEvent(''); setIsOpen(false); }} className="w-full text-left px-4 py-2.5 text-xs text-gray-400 hover:bg-white/5">All Events</button>
                {filteredEvents.map((evt, idx) => (
                  <button key={idx} onClick={() => { setSelectedEvent(evt); setIsOpen(false); }} className="w-full text-left px-4 py-2.5 text-xs text-gray-300 hover:bg-[#4ade80]/10 hover:text-[#4ade80] truncate">{evt}</button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}