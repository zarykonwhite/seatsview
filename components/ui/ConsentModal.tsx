"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ShieldCheck, Check, X, ExternalLink, Loader2 } from "lucide-react";
import Link from "next/link";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback?: (token: string) => void;
          "error-callback"?: () => void;
          "expired-callback"?: () => void;
          theme?: "light" | "dark" | "auto";
          appearance?: "always" | "execute" | "interaction-only";
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId?: string) => void;
    };
  }
}

interface ConsentModalProps {
  isOpen: boolean;
  onConsent: () => void;
}

const TERMS_URL = "/terms";

export default function ConsentModal({ isOpen, onConsent }: ConsentModalProps) {
  const [agreed, setAgreed] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileReady, setTurnstileReady] = useState(false);
  const [turnstileError, setTurnstileError] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [verifyError, setVerifyError] = useState<string | null>(null);
  const [showFullTerms, setShowFullTerms] = useState(false);

  const turnstileContainerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);

  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  // Load the Turnstile script once
  useEffect(() => {
    if (!isOpen) return;
    if (window.turnstile) {
      setTurnstileReady(true);
      return;
    }
    const scriptId = "cf-turnstile-script";
    if (document.getElementById(scriptId)) {
      // script already loading — poll until ready
      const interval = setInterval(() => {
        if (window.turnstile) {
          setTurnstileReady(true);
          clearInterval(interval);
        }
      }, 200);
      return () => clearInterval(interval);
    }
    const script = document.createElement("script");
    script.id = scriptId;
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.onload = () => setTurnstileReady(true);
    document.body.appendChild(script);
  }, [isOpen]);

  // Render the widget when ready + modal open
  useEffect(() => {
    if (!isOpen || !turnstileReady || !turnstileContainerRef.current) return;
    if (widgetIdRef.current) return; // already rendered
    if (!siteKey) {
      console.error("[ConsentModal] NEXT_PUBLIC_TURNSTILE_SITE_KEY not set");
      return;
    }
    try {
      widgetIdRef.current = window.turnstile!.render(turnstileContainerRef.current, {
        sitekey: siteKey,
        callback: (token) => {
          setTurnstileToken(token);
          setTurnstileError(false);
        },
        "error-callback": () => setTurnstileError(true),
        "expired-callback": () => setTurnstileToken(null),
        theme: "dark",
        appearance: "always",
      });
    } catch (err) {
      console.error("[ConsentModal] Turnstile render failed:", err);
      setTurnstileError(true);
    }
  }, [isOpen, turnstileReady, siteKey]);

  // Clean up widget when modal closes
  useEffect(() => {
    if (!isOpen && widgetIdRef.current && window.turnstile) {
      try {
        window.turnstile.remove(widgetIdRef.current);
      } catch {}
      widgetIdRef.current = null;
    }
  }, [isOpen]);

  const canContinue = agreed && Boolean(turnstileToken) && !isVerifying;

  const handleContinue = useCallback(async () => {
    if (!canContinue) return;
    setIsVerifying(true);
    setVerifyError(null);
    try {
      const res = await fetch("/api/consent/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token: turnstileToken }),
      });
      const data = await res.json();
      if (!data.success) {
        setVerifyError(data.error || "Verification failed. Please try again.");
        setTurnstileToken(null);
        if (widgetIdRef.current) window.turnstile?.reset(widgetIdRef.current);
        return;
      }
      onConsent();
    } catch {
      setVerifyError("Network error — please try again.");
      setTurnstileToken(null);
      if (widgetIdRef.current) window.turnstile?.reset(widgetIdRef.current);
    } finally {
      setIsVerifying(false);
    }
  }, [canContinue, turnstileToken, onConsent]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[900]"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[901] flex items-center justify-center p-4 overflow-y-auto"
          >
            <div className="w-full max-w-lg bg-[#141414] border border-white/10 rounded-2xl shadow-2xl my-8">
              {/* Header */}
              <div className="p-5 md:p-6 border-b border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#4ade80]/15 border border-[#4ade80]/30 flex items-center justify-center flex-shrink-0">
                    <ShieldCheck className="w-5 h-5 text-[#4ade80]" />
                  </div>
                  <div>
                    <h2 className="text-white font-bold text-lg md:text-xl">
                      Before you continue
                    </h2>
                    <p className="text-gray-500 text-xs md:text-sm mt-0.5">
                      SeatsView is for adults aged 18 or older
                    </p>
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="p-5 md:p-6 space-y-4">
                {/* Age + Terms agreement */}
                <label
                  className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                    agreed
                      ? "bg-[#4ade80]/10 border-[#4ade80]/30"
                      : "bg-[#0f0f0f] border-white/10 hover:border-white/20"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={agreed}
                    onChange={(e) => setAgreed(e.target.checked)}
                    className="mt-0.5 w-5 h-5 accent-[#4ade80] flex-shrink-0 cursor-pointer"
                  />
                  <div className="text-sm text-gray-300 leading-relaxed">
                    I confirm I am <strong className="text-white">18 years or older</strong>,
                    and I have read and agree to the{" "}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setShowFullTerms(true);
                      }}
                      className="text-[#4ade80] hover:underline font-medium"
                    >
                      Terms, Privacy Policy &amp; Community Guidelines
                    </button>
                    .
                  </div>
                </label>

                {/* Turnstile verification */}
                <div className="bg-[#0f0f0f] border border-white/10 rounded-xl p-3">
                  <div className="text-xs text-gray-500 mb-2 flex items-center gap-1.5">
                    <Check className="w-3.5 h-3.5 text-[#4ade80]" />
                    Human verification (Cloudflare Turnstile — one click)
                  </div>
                  <div className="flex justify-center">
                    <div ref={turnstileContainerRef} />
                  </div>
                  {turnstileError && (
                    <p className="text-red-400 text-xs mt-2 text-center">
                      Verification failed — try reloading the page
                    </p>
                  )}
                  {!siteKey && (
                    <p className="text-red-400 text-xs mt-2 text-center">
                      Verification unavailable — contact support
                    </p>
                  )}
                </div>

                {verifyError && (
                  <p className="text-red-400 text-sm text-center">{verifyError}</p>
                )}
              </div>

              {/* Footer */}
              <div className="p-5 md:p-6 border-t border-white/5 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleContinue}
                  disabled={!canContinue}
                  className="w-full bg-[#4ade80] text-black font-bold py-3 rounded-xl hover:bg-green-400 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  {isVerifying ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Verifying…
                    </>
                  ) : (
                    "Continue to SeatsView"
                  )}
                </button>
                <p className="text-gray-500 text-xs text-center">
                  Tick both above to continue. Consent is kept for this browser session.
                </p>
              </div>
            </div>
          </motion.div>

          {/* Full Terms overlay */}
          <AnimatePresence>
            {showFullTerms && (
              <>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="fixed inset-0 bg-black/90 z-[910]"
                />
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="fixed inset-0 z-[911] flex items-center justify-center p-4"
                >
                  <div className="w-full max-w-3xl bg-[#141414] border border-white/10 rounded-2xl shadow-2xl max-h-[90vh] flex flex-col">
                    <div className="p-4 md:p-5 border-b border-white/5 flex items-center justify-between flex-shrink-0">
                      <h3 className="text-white font-bold text-base md:text-lg">
                        Terms, Privacy &amp; Community Guidelines
                      </h3>
                      <button
                        type="button"
                        onClick={() => setShowFullTerms(false)}
                        className="p-2 text-gray-400 hover:text-white transition-colors"
                        aria-label="Close"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-4 md:p-6">
                      {/* <iframe
                        src={TERMS_URL}
                        title="Terms and Privacy"
                        className="w-full h-[60vh] bg-[#0f0f0f] rounded-lg border border-white/5"
                      /> */}
                      <iframe
                        src="/terms?embed=1"
                        title="Terms and Privacy"
                        sandbox="allow-same-origin"
                        className="w-full h-[60vh] bg-[#0f0f0f] rounded-lg border border-white/5"
                      />
                    </div>
                    <div className="p-4 md:p-5 border-t border-white/5 flex flex-wrap gap-3 flex-shrink-0">
                      <Link
                        href={TERMS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1.5 bg-[#1a1a1a] text-white text-sm font-medium py-2.5 rounded-xl border border-white/10 hover:bg-[#2a2a2a] transition-colors"
                      >
                        Open in new tab <ExternalLink className="w-3.5 h-3.5" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => setShowFullTerms(false)}
                        className="flex-1 bg-[#4ade80] text-black text-sm font-bold py-2.5 rounded-xl hover:bg-green-400 transition-colors"
                      >
                        Back to consent
                      </button>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </>
      )}
    </AnimatePresence>
  );
}