// "use client";

// import { useState, useEffect, useRef } from 'react';
// import { Plus } from 'lucide-react';
// import { motion, AnimatePresence } from 'framer-motion';
// import Link from 'next/link';

// export default function CreatePostButton() {
//   const [isVisible, setIsVisible] = useState(true);
//   const isScrollableRef = useRef(false);

//   useEffect(() => {
//     let hideTimer: NodeJS.Timeout;

//     const checkAndTimer = () => {
//       // 1. Measure if the page is physically scrollable
//       const hasScroll = document.documentElement.scrollHeight > window.innerHeight;
//       isScrollableRef.current = hasScroll;

//       // 2. If it CANNOT scroll, make sure it's visible and kill the timer
//       if (!hasScroll) {
//         setIsVisible(true);
//         clearTimeout(hideTimer);
//         return;
//       }

//       // 3. If it CAN scroll, start the 5-second timer to hide it
//       clearTimeout(hideTimer);
//       hideTimer = setTimeout(() => {
//         setIsVisible(false);
//       }, 5000);
//     };

//     // Small delay to ensure all images/fonts are loaded before measuring
//     const initialDelay = setTimeout(() => {
//       checkAndTimer();
//     }, 300);

//     // On scroll: if the page is scrollable, show and reset the timer
//     const handleScroll = () => {
//       if (!isScrollableRef.current) return;
      
//       setIsVisible(true);
//       clearTimeout(hideTimer);
//       hideTimer = setTimeout(() => {
//         setIsVisible(false);
//       }, 5000);
//     };

//     window.addEventListener('scroll', handleScroll);
//     window.addEventListener('resize', checkAndTimer);

//     return () => {
//       clearTimeout(initialDelay);
//       clearTimeout(hideTimer);
//       window.removeEventListener('scroll', handleScroll);
//       window.removeEventListener('resize', checkAndTimer);
//     };
//   }, []);

//   return (
//     <AnimatePresence>
//       {isVisible && (
//         <motion.div
//           initial={{ opacity: 0, scale: 0.8, y: 20 }}
//           animate={{ opacity: 1, scale: 1, y: 0 }}
//           exit={{ opacity: 0, scale: 0.8, y: 20 }}
//           transition={{ duration: 0.3, ease: "easeOut" }}
//           className="fixed bottom-5 md:bottom-6 inset-x-0 mx-auto w-max z-[100] pointer-events-auto"
//         >
//           <Link 
//             href="/add" 
//             className="group flex items-center justify-center w-12 h-12 md:w-14 md:h-14 bg-[#4ade80] rounded-full border-2 border-black shadow-[0_0_15px_rgba(74,222,128,0.3)] hover:shadow-[0_0_25px_rgba(74,222,128,0.6)] transition-all duration-300 hover:scale-110"
//             aria-label="Post a new experience"
//           >
//             <Plus className="w-6 h-6 md:w-7 md:h-7 text-white stroke-[3px] group-hover:rotate-90 transition-transform duration-300" />
//           </Link>
//         </motion.div>
//       )}
//     </AnimatePresence>
//   );
// }

"use client";

import { useState, useEffect, useRef } from 'react';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function CreatePostButton() {
  const [isVisible, setIsVisible] = useState(true);
  const isScrollableRef = useRef(false);
  const pathname = usePathname();

  // 🚨 BULLETPROOF URL PARSING
  const getPrefillLink = () => {
    // Split the path into segments, filtering out empty strings
    const segments = pathname.split('/').filter(Boolean); 
    
    // Default values
    let venueSlug = '';
    let block = '';
    let row = '';
    let seat = '';

    // Iterate through segments and find the keys
    for (let i = 0; i < segments.length; i++) {
      if (segments[i] === 'venue' && segments[i + 1]) {
        venueSlug = decodeURIComponent(segments[i + 1]);
      }
      if (segments[i] === 'block' && segments[i + 1]) {
        block = decodeURIComponent(segments[i + 1]);
      }
      if (segments[i] === 'row' && segments[i + 1]) {
        row = decodeURIComponent(segments[i + 1]);
      }
      if (segments[i] === 'seat' && segments[i + 1]) {
        seat = decodeURIComponent(segments[i + 1]);
      }
    }

    // Build the query string
    const params = new URLSearchParams();
    if (venueSlug) params.set('venue', venueSlug);
    if (block) params.set('block', block);
    if (row) params.set('row', row);
    if (seat) params.set('seat', seat);

    const queryString = params.toString();
    return queryString ? `/add?${queryString}` : '/add';
  };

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
            href={getPrefillLink()} 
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