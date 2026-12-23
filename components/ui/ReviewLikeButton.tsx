"use client";

import { useState } from 'react';
import { Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ReviewLikeButton({
  reviewId,
  initialLikes,
  initialLiked = false,
}: {
  reviewId: string;
  initialLikes: number;
  initialLiked?: boolean;
}) {
  const router = useRouter();
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikes);
  const [isPending, setIsPending] = useState(false);

  const handleLike = async () => {
    if (isPending) return;

    const newLiked = !isLiked;
    const newCount = newLiked ? likeCount + 1 : Math.max(0, likeCount - 1);

    // Optimistic UI update
    setIsLiked(newLiked);
    setLikeCount(newCount);
    setIsPending(true);

    try {
      const res = await fetch('/api/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: reviewId, type: 'review' }),
      });

      if (res.status === 401) {
        // Not logged in — revert and send to sign-in, preserving current path
        setIsLiked(!newLiked);
        setLikeCount(likeCount);
        const currentPath = window.location.pathname + window.location.search;
        router.push(`/sign-in?next=${encodeURIComponent(currentPath)}`);
        return;
      }

      if (!res.ok) {
        // Server error — revert
        setIsLiked(!newLiked);
        setLikeCount(likeCount);
        return;
      }

      const data = await res.json();
      if (data.success) {
        setIsLiked(data.liked);
        setLikeCount(data.likes);
      } else {
        setIsLiked(!newLiked);
        setLikeCount(likeCount);
      }
    } catch (err) {
      // Network error — revert
      setIsLiked(!newLiked);
      setLikeCount(likeCount);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <button
      onClick={handleLike}
      disabled={isPending}
      className={`flex items-center gap-1.5 transition-colors ${isLiked ? 'text-[#4ade80]' : 'text-gray-400 hover:text-[#4ade80]'}`}
    >
      <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#4ade80]' : ''}`} />
      <span className="text-xs font-medium">{likeCount}</span>
    </button>
  );
}