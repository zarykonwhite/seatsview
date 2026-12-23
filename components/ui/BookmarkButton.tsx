"use client";

import { useState } from 'react';
import { Bookmark } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function BookmarkButton({
  reviewId,
  initialBookmarked = false,
}: {
  reviewId: string;
  initialBookmarked?: boolean;
}) {
  const router = useRouter();
  const [isBookmarked, setIsBookmarked] = useState(initialBookmarked);
  const [isPending, setIsPending] = useState(false);

  const handleBookmark = async () => {
    if (isPending) return;

    const newBookmarked = !isBookmarked;
    setIsBookmarked(newBookmarked);
    setIsPending(true);

    try {
      const res = await fetch('/api/bookmarks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: reviewId }),
      });

      if (res.status === 401) {
        setIsBookmarked(!newBookmarked);
        const currentPath = window.location.pathname + window.location.search;
        router.push(`/sign-in?next=${encodeURIComponent(currentPath)}`);
        return;
      }

      if (!res.ok) {
        setIsBookmarked(!newBookmarked);
        return;
      }

      const data = await res.json();
      if (data.success) {
        setIsBookmarked(data.bookmarked);
      } else {
        setIsBookmarked(!newBookmarked);
      }
    } catch (err) {
      setIsBookmarked(!newBookmarked);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <button
      onClick={handleBookmark}
      disabled={isPending}
      className={`${isBookmarked ? 'text-[#4ade80]' : 'hover:text-white'}`}
      aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark'}
    >
      <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-[#4ade80]' : ''}`} />
    </button>
  );
}