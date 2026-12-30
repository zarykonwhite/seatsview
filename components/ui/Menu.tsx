"use client";

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { MoreVertical, X, LogOut, LogIn, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { createClient } from '@/lib/supabase/client';
import { usePathname, useRouter } from 'next/navigation';
import { buildAddPrefillLink } from '@/lib/prefill';

export default function Menu() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState({ top: 0, right: 0 });
  const [user, setUser] = useState<any>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const supabase = createClient();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getUser();
      setUser(data?.user ?? null);
    })();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const updatePosition = () => {
      if (!buttonRef.current) return;
      const rect = buttonRef.current.getBoundingClientRect();
      setCoords({
        top: rect.bottom + 8,
        right: window.innerWidth - rect.right,
      });
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
    };
  }, [isMenuOpen]);

  const menuItems = [
    { name: 'Home', path: '/' },
    { name: 'Profile', path: '/profile' },
    { name: 'Become Partner', path: '/partner' },
    { name: 'About', path: '/about' },
    { name: 'F&Q', path: '/faq' },
    { name: 'Contact', path: '/contact' },
    { name: 'Legal', path: '/terms' },
  ];

  const addPrefillHref = buildAddPrefillLink(pathname);

  const handleSignOut = async () => {
    setIsMenuOpen(false);
    await supabase.auth.signOut();
    router.refresh();
  };

  const handleAuthClick = async () => {
    setIsMenuOpen(false);
    if (user) {
      await handleSignOut();
    } else {
      router.push('/sign-in');
    }
  };

  const menuOverlay = (
    <AnimatePresence>
      {isMenuOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsMenuOpen(false)}
            className="md:hidden fixed inset-0 bg-black/70 backdrop-blur-sm z-[190]"
          />

          {/* Desktop dropdown */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            style={{ top: coords.top, right: coords.right }}
            className="hidden md:block fixed z-[200] w-56 rounded-xl border border-white/10 shadow-2xl bg-[#1a1a1a] overflow-hidden"
          >
            <div className="flex flex-col py-2">
              {menuItems.map((item, index) => (
                <Link
                  key={index}
                  href={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className="px-5 py-2.5 text-sm font-medium text-gray-300 hover:text-[#4ade80] hover:bg-white/5 transition-colors"
                >
                  {item.name}
                </Link>
              ))}

              {/* Add Review — hero button (with prefill) */}
              <Link
                href={addPrefillHref}
                onClick={() => setIsMenuOpen(false)}
                className="mx-3 mt-2 mb-1 flex items-center justify-center gap-2 bg-[#4ade80] text-black text-sm font-bold py-2.5 rounded-xl hover:bg-green-400 transition-all shadow-[0_0_20px_rgba(74,222,128,0.35)] hover:shadow-[0_0_28px_rgba(74,222,128,0.55)]"
              >
                <PlusCircle className="w-4 h-4" />
                Add Review
              </Link>

              {/* Auth button */}
              <button
                onClick={handleAuthClick}
                className={`flex items-center gap-2 px-5 py-2.5 text-sm font-medium transition-colors border-t border-white/5 mt-1 ${
                  user
                    ? 'text-red-400 hover:text-red-300 hover:bg-red-500/10'
                    : 'text-[#4ade80] hover:bg-[#4ade80]/10'
                }`}
              >
                {user ? (
                  <>
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    Sign In
                  </>
                )}
              </button>
            </div>
          </motion.div>

          {/* Mobile drawer */}
          <motion.div
            initial={{ x: '100%', opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: '100%', opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 250 }}
            className="md:hidden fixed inset-y-0 right-0 w-64 max-w-[80vw] bg-[#141414] border-l border-white/10 z-[200] flex flex-col pt-4"
          >
            <button
              onClick={() => setIsMenuOpen(false)}
              className="absolute top-3 right-3 p-2 text-gray-400 hover:text-white transition-colors"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex flex-col py-4 mt-6">
              {menuItems.map((item, index) => (
                <Link
                  key={index}
                  href={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className="px-6 py-4 text-base font-medium text-gray-300 hover:text-[#4ade80] hover:bg-white/5 transition-colors"
                >
                  {item.name}
                </Link>
              ))}

              {/* Add Review — hero button (with prefill) */}
              <Link
                href={addPrefillHref}
                onClick={() => setIsMenuOpen(false)}
                className="mx-4 mt-3 mb-2 flex items-center justify-center gap-2 bg-[#4ade80] text-black text-base font-bold py-3 rounded-xl hover:bg-green-400 transition-all shadow-[0_0_20px_rgba(74,222,128,0.35)] hover:shadow-[0_0_28px_rgba(74,222,128,0.55)]"
              >
                <PlusCircle className="w-5 h-5" />
                Add Review
              </Link>

              {/* Auth button */}
              <button
                onClick={handleAuthClick}
                className={`flex items-center gap-2 px-6 py-4 text-base font-medium transition-colors border-t border-white/5 mt-2 ${
                  user
                    ? 'text-red-400 hover:text-red-300 hover:bg-red-500/10'
                    : 'text-[#4ade80] hover:bg-[#4ade80]/10'
                }`}
              >
                {user ? (
                  <>
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </>
                ) : (
                  <>
                    <LogIn className="w-4 h-4" />
                    Sign In
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <button
        ref={buttonRef}
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        className="flex-shrink-0 text-gray-400 hover:text-white transition-colors p-1 md:p-2 z-[60] relative"
        aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
      >
        {isMenuOpen ? <X className="w-6 h-6 md:w-7 md:h-7" /> : <MoreVertical className="w-6 h-6 md:w-7 md:h-7" />}
      </button>

      {mounted ? createPortal(menuOverlay, document.body) : null}
    </>
  );
}