"use client";

import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Image as ImageIcon, Video } from 'lucide-react';

interface CompressionOverlayProps {
  isOpen: boolean;
  kind: 'image' | 'video';
  progress?: number; // 0-100 for video, undefined for image
  fileName?: string;
}

export default function CompressionOverlay({
  isOpen,
  kind,
  progress,
  fileName,
}: CompressionOverlayProps) {
  const isVideo = kind === 'video';

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[500]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md bg-[#141414] border border-white/10 rounded-2xl p-6 z-[501] shadow-2xl text-center"
          >
            {/* Icon */}
            <div className="relative w-16 h-16 mx-auto mb-4">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 rounded-full border-2 border-[#4ade80]/30 border-t-[#4ade80]"
              />
              <div className="absolute inset-0 flex items-center justify-center">
                {isVideo ? (
                  <Video className="w-6 h-6 text-[#4ade80]" />
                ) : (
                  <ImageIcon className="w-6 h-6 text-[#4ade80]" />
                )}
              </div>
            </div>

            {/* Heading */}
            <h3 className="text-white font-bold text-lg mb-2">
              {isVideo
                ? 'Your video is a big one.'
                : 'Optimizing your image.'}
            </h3>

            {/* Body */}
            <p className="text-gray-400 text-sm leading-relaxed mb-4">
              {isVideo
                ? 'We\u2019re compressing it to a size that loads fast for everyone. This may slightly reduce resolution \u2014 for the sharpest result, upload a 5\u201310 MB clip next time.'
                : 'We\u2019re reducing the file size so pages load quickly. Quality stays sharp.'}
            </p>

            {/* Progress bar (video only — has progress from Mediabunny) */}
            {isVideo && typeof progress === 'number' && (
              <div className="mb-2">
                <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.3 }}
                    className="h-full bg-[#4ade80] rounded-full"
                  />
                </div>
                <p className="text-gray-500 text-xs mt-1.5">{progress}%</p>
              </div>
            )}

            {/* Spinner for image / while waiting */}
            {(!isVideo || typeof progress !== 'number') && (
              <div className="flex items-center justify-center gap-2 text-gray-500 text-xs">
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Please wait…</span>
              </div>
            )}

            {fileName && (
              <p className="text-gray-600 text-[10px] mt-3 truncate">{fileName}</p>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}