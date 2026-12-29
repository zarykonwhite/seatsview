"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import ConsentModal from "./ConsentModal";
import { createClient } from "@/lib/supabase/client";

const CONSENT_COOKIE = "sv_consent";
const SKIP_PATHS = ["/sign-in", "/terms"];

/**
 * ConsentGate
 * - Shown to non-signed-in users on every page EXCEPT /sign-in and /terms.
 * - Once they tick agree + pass Turnstile → sets a session cookie → modal closes.
 * - Signed-in users: never shown.
 * - The cookie is session-scoped (expires when the browser closes) — per your choice.
 */
export default function ConsentGate() {
  const pathname = usePathname();
  const [showModal, setShowModal] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    // Skip routes the user needs to read to consent
    if (SKIP_PATHS.some((p) => pathname?.startsWith(p))) {
      setShowModal(false);
      setChecked(true);
      return;
    }

    // Already given consent this session?
    const hasConsent = document.cookie
      .split("; ")
      .some((c) => c.startsWith(`${CONSENT_COOKIE}=`));
    if (hasConsent) {
      setShowModal(false);
      setChecked(true);
      return;
    }

    // Check if the user is signed in — signed-in users skip the modal
    (async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.auth.getUser();
        if (data?.user) {
          // Signed-in user → no consent needed → set cookie so we don't recheck
          document.cookie = `${CONSENT_COOKIE}=1; path=/; SameSite=Lax`;
          setShowModal(false);
        } else {
          setShowModal(true);
        }
      } catch {
        // If auth check fails, still show the modal to be safe
        setShowModal(true);
      } finally {
        setChecked(true);
      }
    })();
  }, [pathname]);

  const handleConsent = () => {
    // Session cookie — no expiry = cleared when the browser closes
    document.cookie = `${CONSENT_COOKIE}=1; path=/; SameSite=Lax`;
    setShowModal(false);
  };

  // Don't render anything until we know whether to show the modal (avoids flash)
  if (!checked) return null;

  return <ConsentModal isOpen={showModal} onConsent={handleConsent} />;
}