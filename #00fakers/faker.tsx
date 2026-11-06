"use client";

import { useState } from 'react';
import { MoreVertical, X } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

export default function Menu() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const menuItems = [
    { name: 'Home', path: '/' },
    { name: 'Profile', path: '/profile' },
    { name: 'Become Partner', path: '/partner' },
    { name: 'About', path: '/about' },
    { name: 'F&Q', path: '/faq' },
  ];

  return (
    <>
      {/* MAIN HEADER BUTTON WITH GLOW */}
      <button 
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className="flex-shrink-0 text-gray-400 hover:text-[#4ade80] p-2 rounded-full transition-all duration-300 z-[60] relative hover:bg-white/5 hover:shadow-[0_0_15px_rgba(74,222,128,0.15)]"
      >
        {isMenuOpen ? <X className="w-6 h-6 md:w-7 md:h-7" /> : <MoreVertical className="w-6 h-6 md:w-7 md:h-7" />}
      </button>

      {/* DROPDOWN / SIDEBAR MENU */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Mobile Backdrop overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 md:hidden"
            />

            {/* The Menu Container */}
            <motion.div
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 250 }}
              className="fixed inset-y-0 right-0 w-64 bg-[#141414] border-l border-white/10 z-50 flex flex-col pt-16 md:pt-0
                         md:absolute md:inset-auto md:top-16 md:right-4 md:w-52 md:rounded-xl md:border md:border-white/10 md:shadow-2xl md:bg-[#1a1a1a]"
            >
              {/* Menu Items with Glow Effect */}
              <div className="flex flex-col py-4 md:py-2">
                {menuItems.map((item, index) => (
                  <Link
                    key={index}
                    href={item.path}
                    onClick={() => setIsMenuOpen(false)}
                    className="mx-2 px-4 py-3 md:py-2 text-base md:text-sm font-medium text-gray-300 hover:text-[#4ade80] rounded-lg transition-all duration-300 hover:bg-white/5 hover:shadow-[0_0_15px_rgba(74,222,128,0.1)]"
                  >
                    {item.name}
                  </Link>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}