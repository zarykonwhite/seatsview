"use client";

import { useState, useEffect, useRef } from 'react';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { buildAddPrefillLink } from '@/lib/prefill';

export default function CreatePostButton() {
  const [isVisible, setIsVisible] = useState(true);
  const isScrollableRef = useRef(false);
  const pathname = usePathname();

  useEffect(() => {
    let hideTimer: NodeJS.Timeout;

    const checkAndTimer = () => {
      const hasScroll = document.documentElement.scrollHeight > window.innerHeight;
      isScrollableRef.current = hasScroll;

      if (!hasScroll) {
        setIsVisible(true);
        clearTimeout(hideTimer);
        return;
      }

      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setIsVisible(false), 5000);
    };

    const initialDelay = setTimeout(() => checkAndTimer(), 300);

    const handleScroll = () => {
      if (!isScrollableRef.current) return;
      setIsVisible(true);
      clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setIsVisible(false), 5000);
    };

    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', checkAndTimer);

    return () => {
      clearTimeout(initialDelay);
      clearTimeout(hideTimer);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', checkAndTimer);
    };
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          className="fixed bottom-5 md:bottom-6 inset-x-0 mx-auto w-max z-[100] pointer-events-auto"
        >
          <Link
            href={buildAddPrefillLink(pathname)}
            className="group flex items-center justify-center w-12 h-12 md:w-14 md:h-14 bg-[#4ade80] rounded-full border-2 border-black shadow-[0_0_15px_rgba(74,222,128,0.3)] hover:shadow-[0_0_25px_rgba(74,222,128,0.6)] transition-all duration-300 hover:scale-110"
            aria-label="Post a new experience"
          >
            <Plus className="w-6 h-6 md:w-7 md:h-7 text-white stroke-[3px] group-hover:rotate-90 transition-transform duration-300" />
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
  );
}