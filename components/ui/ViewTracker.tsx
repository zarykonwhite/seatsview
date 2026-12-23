"use client";

import { useEffect } from 'react';

export default function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const path = window.location.pathname + window.location.search;

    // Fire and forget — include the visited path for analytics
    fetch(`/api/venues/${slug}/view`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path }),
    }).catch(err => console.error("View tracking failed:", err));
  }, [slug]);

  return null;
}