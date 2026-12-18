"use client";

import { useState } from 'react';
import { Heart } from 'lucide-react';

export default function ReviewLikeButton({ reviewId, initialLikes }: { reviewId: string, initialLikes: number }) {
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(initialLikes);

  const handleLike = async () => {
    const newAction = isLiked ? 'unlike' : 'like';
    const newCount = isLiked ? likeCount - 1 : likeCount + 1;

    // Optimistic UI update
    setIsLiked(!isLiked);
    setLikeCount(newCount);

    try {
      await fetch('/api/likes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: reviewId, type: 'review', action: newAction })
      });
    } catch (err) {
      // Revert on failure
      setIsLiked(isLiked);
      setLikeCount(likeCount);
    }
  };

  return (
    <button onClick={handleLike} className={`flex items-center gap-1.5 transition-colors ${isLiked ? 'text-[#4ade80]' : 'text-gray-400 hover:text-[#4ade80]'}`}>
      <Heart className={`w-4 h-4 ${isLiked ? 'fill-[#4ade80]' : ''}`} />
      <span className="text-xs font-medium">{likeCount}</span>
    </button>
  );
}