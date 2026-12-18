"use client";

import { useState, useEffect, useRef, memo } from 'react';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import { Banner } from '@/types';
import Link from 'next/link';

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.2 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.4, ease: "easeIn" } }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

// --- STATIC DESKTOP CONTENT (No Animations, No Timers) ---
const StaticCardContent = memo(({ banner }: { banner: Banner }) => {
  if (!banner || !banner.image) return <div className="w-full h-full bg-[#0f0f0f]" />;
  const isVideo = (url: string) => /\.(mp4|webm|ogg|mov|m4v)$/i.test(url);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden">
      {isVideo(banner.image) ? (
        <video src={banner.image} autoPlay loop muted playsInline className="w-full h-full object-cover" />
      ) : (
        <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/50 to-transparent" />
      
      <div className="absolute inset-0 flex flex-col justify-center p-6 md:p-8">
        <div className="relative z-10">
          <h2 className="text-white font-bold text-2xl md:text-3xl max-w-sm drop-shadow-lg">{banner.title}</h2>
          <p className="text-[#4ade80] font-semibold mt-2 text-sm md:text-lg max-w-sm drop-shadow-md">{banner.description}</p>
          <Link href={banner.link || '#'} className="inline-block bg-white text-black text-xs font-bold px-5 py-2 rounded-md mt-4 hover:bg-[#4ade80] transition-colors">JOIN NOW</Link>
        </div>
      </div>
    </div>
  );
});

// --- ANIMATED MOBILE CONTENT (Cinematic Effect) ---
const AnimatedCardContent = memo(({ banner }: { banner: Banner }) => {
  if (!banner || !banner.image) return <div className="w-full h-full bg-[#0f0f0f]" />;
  const isVideo = (url: string) => /\.(mp4|webm|ogg|mov|m4v)$/i.test(url);

  return (
    <AnimatePresence mode="wait">
      <motion.div key={banner.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }} className="absolute inset-0 w-full h-full overflow-hidden">
        <motion.div initial={{ scale: 1.1, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 1.2, ease: "easeOut" }} className="absolute inset-0 w-full h-full">
          {isVideo(banner.image) ? (
            <video src={banner.image} autoPlay loop muted playsInline className="w-full h-full object-cover" />
          ) : (
            <img src={banner.image} alt={banner.title} className="w-full h-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/50 to-transparent" />
        </motion.div>

        <div className="absolute inset-0 flex flex-col justify-center p-6 md:p-8">
          <motion.div variants={containerVariants} initial="hidden" animate="visible" exit="exit" className="relative z-10">
            <motion.h2 variants={itemVariants} className="text-white font-bold text-2xl md:text-3xl max-w-sm drop-shadow-lg">{banner.title}</motion.h2>
            <motion.p variants={itemVariants} className="text-[#4ade80] font-semibold mt-2 text-sm md:text-lg max-w-sm drop-shadow-md">{banner.description}</motion.p>
            <motion.div variants={itemVariants}>
              <Link href={banner.link || '#'} className="inline-block bg-white text-black text-xs font-bold px-5 py-2 rounded-md mt-4 hover:bg-[#4ade80] transition-colors">JOIN NOW</Link>
            </motion.div>
          </motion.div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
});

export default function HeroCarousel({ banners }: { banners: Banner[] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDesktop, setIsDesktop] = useState(false);

  const [isInteracting, setIsInteracting] = useState(false);
  const interactionTimeout = useRef<NodeJS.Timeout | null>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');
    setIsDesktop(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);

  // 🚨 MOBILE ONLY TIMER
  useEffect(() => {
    // If we are on desktop, DO NOT start the timer.
    if (isDesktop || isInteracting) return;
    
    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 12000);
    
    return () => clearInterval(timer);
  }, [isDesktop, isInteracting, banners.length]);

  const handleInteractionStart = () => {
    if (isDesktop) return; // Ignore interactions on desktop
    setIsInteracting(true);
    if (interactionTimeout.current) clearTimeout(interactionTimeout.current);
  };

  const handleInteractionEnd = () => {
    if (isDesktop) return;
    if (interactionTimeout.current) clearTimeout(interactionTimeout.current);
    interactionTimeout.current = setTimeout(() => setIsInteracting(false), 4000);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isDesktop) return;
    handleInteractionStart();
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (isDesktop) return;
    handleInteractionEnd();
    if (touchStartY === null) return;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchStartY - touchEndY;

    if (deltaY > 40) {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    } else if (deltaY < -40) {
      setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
    }
    setTouchStartY(null);
  };

  // DESKTOP: Always show Banner 0 on the left, and Banner 1 on the right
  // MOBILE: Show the currentIndex
  const leftBanner = isDesktop ? banners[0] : banners[currentIndex];
  const rightBanner = isDesktop ? banners[1] : banners[(currentIndex + 1) % banners.length];

  return (
    <div 
      className="relative w-full overflow-hidden mt-2"
      onMouseEnter={handleInteractionStart}
      onMouseLeave={handleInteractionEnd}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-0 md:gap-4">
        
        {/* Left Card */}
        <div className="relative w-full h-48 md:h-64 overflow-hidden group cursor-grab active:cursor-grabbing rounded-none md:rounded-2xl border-b border-white/5 md:border md:border-white/10">
          {isDesktop ? (
            <StaticCardContent banner={leftBanner} />
          ) : (
            <AnimatedCardContent banner={leftBanner} />
          )}
        </div>

        {/* Right Card (Desktop Only) */}
        <div className="hidden md:block relative w-full h-64 overflow-hidden group cursor-grab active:cursor-grabbing rounded-2xl border border-white/10">
          {isDesktop ? (
            <StaticCardContent banner={rightBanner} />
          ) : (
            <AnimatedCardContent banner={rightBanner} />
          )}
        </div>

      </div>
    </div>
  );
}