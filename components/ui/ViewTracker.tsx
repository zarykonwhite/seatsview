"use client";

import { useEffect } from 'react';

export default function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    // Fire and forget
    fetch(`/api/venues/${slug}/view`, { method: 'POST' })
      .catch(err => console.error("View tracking failed:", err));
  }, [slug]);

  return null; // It renders absolutely nothing visible
}