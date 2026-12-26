"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, ScanLine } from 'lucide-react';

interface ModerationOverlayProps {
  isOpen: boolean;
  slowHint?: boolean; // true when > 4s elapsed
}

export default function ModerationOverlay({
  isOpen,
  slowHint = false,
}: ModerationOverlayProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-md z-[500]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md bg-[#141414] border border-[#4ade80]/20 rounded-2xl p-6 z-[501] shadow-2xl text-center"
          >
            {/* Animated shield with scan line */}
            <div className="relative w-20 h-20 mx-auto mb-5">
              <motion.div
                animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute inset-0 rounded-full bg-[#4ade80]/10 border border-[#4ade80]/30 flex items-center justify-center"
              >
                <ShieldCheck className="w-9 h-9 text-[#4ade80]" />
              </motion.div>
              {/* Scan line sweeping vertically */}
              <motion.div
                animate={{ y: [-28, 28, -28] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute left-3 right-3 top-1/2 h-[2px] bg-gradient-to-r from-transparent via-[#4ade80] to-transparent rounded-full"
              />
            </div>

            <h3 className="text-white font-bold text-lg mb-2">
              Keeping SeatsView safe
            </h3>
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              Our AI is scanning your content for the safety of everyone on the platform. This usually takes a few seconds.
            </p>

            {slowHint && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-[#4ade80] text-xs mb-3"
              >
                Video moderation takes a little longer — hang tight.
              </motion.p>
            )}

            <div className="flex items-center justify-center gap-1.5 pt-2">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.2, 1] }}
                  transition={{
                    duration: 1.4,
                    repeat: Infinity,
                    delay: i * 0.2,
                    ease: 'easeInOut',
                  }}
                  className="w-1.5 h-1.5 rounded-full bg-[#4ade80]"
                />
              ))}
            </div>

            <p className="text-gray-600 text-[10px] mt-4">
              Automated moderation · Reviewed by humans if needed
            </p>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}