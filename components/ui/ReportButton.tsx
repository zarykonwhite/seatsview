"use client";

import { useState } from 'react';
import { Flag, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';

const REASONS = [
  { value: 'spam', label: 'Spam or misleading' },
  { value: 'harassment', label: 'Harassment or bullying' },
  { value: 'hate_speech', label: 'Hate speech' },
  { value: 'sexual_content', label: 'Sexual content' },
  { value: 'violence', label: 'Violence or dangerous content' },
  { value: 'copyright', label: 'Copyright violation' },
  { value: 'personal_info', label: 'Shares personal information' },
  { value: 'other', label: 'Other' },
];

interface ReportButtonProps {
  targetType: 'review' | 'comment' | 'user';
  targetId: string;
  size?: 'sm' | 'md';
  label?: string;
}

export default function ReportButton({
  targetType,
  targetId,
  size = 'sm',
  label,
}: ReportButtonProps) {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const open = () => {
    setIsOpen(true);
    setError(null);
    setSuccess(false);
    setReason('');
    setDetails('');
  };

  const close = () => {
    if (isSubmitting) return;
    setIsOpen(false);
  };

  const submit = async () => {
    if (!reason) {
      setError('Please choose a reason');
      return;
    }
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType, targetId, reason, details }),
      });

      if (res.status === 401) {
        setIsOpen(false);
        router.push('/sign-in?next=' + encodeURIComponent(window.location.pathname + window.location.search));
        return;
      }

      const data = await res.json();

      if (data.success) {
        setSuccess(true);
        setTimeout(() => setIsOpen(false), 1500);
      } else if (res.status === 409) {
        setError('You have already reported this.');
      } else {
        setError(data.error || 'Failed to submit report');
      }
    } catch {
      setError('Network error — try again');
    } finally {
      setIsSubmitting(false);
    }
  };

  const iconSize = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';

  return (
    <>
      <button
        onClick={open}
        className="flex items-center gap-1.5 text-gray-500 hover:text-red-400 transition-colors"
        aria-label="Report content"
      >
        <Flag className={iconSize} />
        {label && <span className="text-xs font-medium">{label}</span>}
      </button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[400]"
              onClick={close}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] max-w-md bg-[#1a1a1a] border border-white/10 rounded-2xl p-6 z-[401] shadow-2xl"
            >
              <button
                onClick={close}
                className="absolute top-3 right-3 p-1.5 text-gray-400 hover:text-white"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>

              {success ? (
                <div className="text-center py-6">
                  <div className="w-12 h-12 rounded-full bg-[#4ade80]/20 flex items-center justify-center mx-auto mb-3">
                    <Flag className="w-6 h-6 text-[#4ade80]" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-1">Report submitted</h3>
                  <p className="text-gray-400 text-sm">
                    Thank you. A moderator will review it shortly.
                  </p>
                </div>
              ) : (
                <>
                  <h3 className="text-white font-bold text-lg mb-4">
                    Report {targetType}
                  </h3>

                  <div className="space-y-2 mb-4">
                    {REASONS.map((r) => (
                      <button
                        key={r.value}
                        type="button"
                        onClick={() => setReason(r.value)}
                        className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors ${
                          reason === r.value
                            ? 'bg-[#4ade80]/15 text-[#4ade80] border border-[#4ade80]/30'
                            : 'bg-[#141414] text-gray-300 border border-white/5 hover:bg-white/5'
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>

                  <textarea
                    placeholder="Additional details (optional)"
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    maxLength={1000}
                    rows={3}
                    className="w-full bg-[#141414] text-white text-sm rounded-lg px-3 py-2 border border-white/5 focus:outline-none focus:ring-1 focus:ring-[#4ade80] resize-none mb-3"
                  />

                  {error && (
                    <p className="text-red-400 text-xs mb-3">{error}</p>
                  )}

                  <div className="flex gap-3">
                    <button
                      onClick={close}
                      disabled={isSubmitting}
                      className="flex-1 py-2.5 rounded-xl bg-[#2a2a2a] text-white font-medium text-sm hover:bg-[#333] transition-colors disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={submit}
                      disabled={isSubmitting || !reason}
                      className="flex-1 py-2.5 rounded-xl bg-red-500 text-white font-bold text-sm hover:bg-red-600 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Submitting...
                        </>
                      ) : 'Submit Report'}
                    </button>
                  </div>
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}