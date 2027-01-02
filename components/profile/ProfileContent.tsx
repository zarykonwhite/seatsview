"use client";

import { useState } from 'react';
import Link from 'next/link';
import {
  Star, Heart, MessageSquare, Bookmark,
  Image as ImageIcon, Pencil, Check, X, Trash2,
  Trophy, Flame, TrendingUp
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import LiveWrapCard, { LiveWrapData } from '@/components/ui/LiveWrapCard';

interface ProfileContentProps {
  profile: {
    userId: string;
    username: string;
    bands?: number;
    level?: number;
    liveStreak?: number;
    reviewCount?: number;
    nationalRank?: number;
  };
  myReviews: any[];
  likedReviews: any[];
  bookmarkedReviews: any[];
  liveWraps: LiveWrapData[];
  currentUserId: string;
}

type Tab = 'reviews' | 'liked' | 'bookmarked' | 'wraps';

function ModerationBadge({ status }: { status?: string }) {
  if (!status || status === 'approved') return null;
  const colors: Record<string, string> = {
    flagged: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    pending: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  return (
    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${colors[status] || 'bg-gray-500/10 text-gray-400 border-gray-500/20'}`}>
      {status}
    </span>
  );
}

export default function ProfileContent({
  profile,
  myReviews,
  likedReviews,
  bookmarkedReviews,
  liveWraps,
  currentUserId,
}: ProfileContentProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>('reviews');

  const [isEditing, setIsEditing] = useState(false);
  const [draftUsername, setDraftUsername] = useState(profile.username);
  const [isSaving, setIsSaving] = useState(false);
  const [usernameError, setUsernameError] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const bands = profile.bands || 0;
  const level = profile.level || 0;
  const levelProgress = Math.round(((bands % 100) / 100) * 100);
  const streak = profile.liveStreak || 0;
  const nationalRank = profile.nationalRank || 0;

  const saveUsername = async () => {
    setUsernameError(null);
    setIsSaving(true);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: draftUsername }),
      });
      const data = await res.json();
      if (data.success) {
        setIsEditing(false);
        router.refresh();
      } else {
        setUsernameError(data.error || 'Failed to update username');
      }
    } catch {
      setUsernameError('Network error — try again');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    try {
      const res = await fetch(`/api/reviews?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (data.success) {
        setConfirmDeleteId(null);
        router.refresh();
      } else {
        alert('Failed to delete: ' + (data.error || 'Unknown error'));
      }
    } catch {
      alert('An error occurred while deleting.');
    } finally {
      setDeletingId(null);
    }
  };

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'reviews', label: 'My Reviews', count: myReviews.length },
    { key: 'liked', label: 'Liked', count: likedReviews.length },
    { key: 'bookmarked', label: 'Bookmarked', count: bookmarkedReviews.length },
    { key: 'wraps', label: 'Live Wraps', count: liveWraps.length },
  ];

  const activeList =
    activeTab === 'reviews' ? myReviews :
    activeTab === 'liked' ? likedReviews :
    bookmarkedReviews;

  const showDelete = activeTab === 'reviews';

  return (
    <div className="max-w-2xl mx-auto px-4 pt-6">
      {/* Profile header */}
      <div className="bg-[#141414] rounded-2xl border border-white/5 p-6 mb-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#4ade80]/20 border border-[#4ade80]/30 flex items-center justify-center text-2xl font-bold text-[#4ade80] flex-shrink-0">
            {profile.username.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            {isEditing ? (
              <div className="flex flex-col gap-2 w-full">
                <div className="flex items-center gap-2 w-full">
                  <input
                    type="text"
                    value={draftUsername}
                    onChange={(e) => setDraftUsername(e.target.value)}
                    maxLength={20}
                    autoFocus
                    className="flex-1 min-w-0 bg-[#1a1a1a] text-white text-base md:text-lg font-bold rounded-lg px-3 py-2 border border-white/10 focus:outline-none focus:ring-1 focus:ring-[#4ade80]"
                  />
                  <button
                    onClick={saveUsername}
                    disabled={isSaving}
                    className="p-2 bg-[#4ade80] text-black rounded-lg hover:bg-green-400 disabled:opacity-50 flex-shrink-0"
                    aria-label="Save username"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => { setIsEditing(false); setDraftUsername(profile.username); setUsernameError(null); }}
                    className="p-2 bg-[#2a2a2a] text-white rounded-lg hover:bg-[#333] flex-shrink-0"
                    aria-label="Cancel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                {usernameError && <p className="text-red-400 text-xs">{usernameError}</p>}
                <p className="text-gray-500 text-xs">3–20 characters. Letters, numbers, underscores.</p>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-white truncate">@{profile.username}</h1>
                <button
                  onClick={() => setIsEditing(true)}
                  className="p-1.5 text-gray-500 hover:text-[#4ade80] transition-colors flex-shrink-0"
                  aria-label="Edit username"
                >
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            )}
            <p className="text-gray-500 text-sm mt-1">
              {myReviews.length} {myReviews.length === 1 ? 'review' : 'reviews'} · {likedReviews.length} liked · {bookmarkedReviews.length} bookmarked
            </p>
          </div>
        </div>

        {/* ─── Bands / Level / Rank / Streak ───────────────────────────────── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-white/5">
          <div className="bg-[#0f0f0f] rounded-xl border border-white/5 p-3">
            <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase tracking-wider mb-1">
              <Trophy className="w-3.5 h-3.5 text-[#4ade80]" /> Bands
            </div>
            <p className="text-white font-bold text-lg">{bands}</p>
          </div>
          <div className="bg-[#0f0f0f] rounded-xl border border-white/5 p-3">
            <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase tracking-wider mb-1">
              <TrendingUp className="w-3.5 h-3.5 text-[#4ade80]" /> Level
            </div>
            <p className="text-white font-bold text-lg">{level}</p>
            <div className="h-1 w-full bg-white/10 rounded-full overflow-hidden mt-1">
              <div className="h-full bg-[#4ade80] rounded-full" style={{ width: `${levelProgress}%` }} />
            </div>
          </div>
          <div className="bg-[#0f0f0f] rounded-xl border border-white/5 p-3">
            <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase tracking-wider mb-1">
              <Flame className="w-3.5 h-3.5 text-[#4ade80]" /> Streak
            </div>
            <p className="text-white font-bold text-lg">{streak}</p>
          </div>
          <div className="bg-[#0f0f0f] rounded-xl border border-white/5 p-3">
            <div className="flex items-center gap-1.5 text-gray-500 text-[10px] uppercase tracking-wider mb-1">
              <Trophy className="w-3.5 h-3.5 text-[#4ade80]" /> National Rank
            </div>
            <p className="text-white font-bold text-lg">{nationalRank ? `#${nationalRank}` : '—'}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto scrollbar-hide">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${
              activeTab === tab.key
                ? 'bg-[#4ade80] text-black'
                : 'bg-[#1a1a1a] text-gray-400 hover:text-white'
            }`}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      {/* ─── LIVE WRAPS TAB ───────────────────────────────────────────────── */}
      {activeTab === 'wraps' ? (
        liveWraps.length === 0 ? (
          <div className="text-center py-20 text-gray-500">
            <p>No Live Wraps yet.</p>
            <p className="text-sm mt-1">Post a review from a live event to earn your first Live Wrap.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            {liveWraps.map((wrap) => (
              <LiveWrapCard key={wrap._id} wrap={wrap} variant="compact" />
            ))}
          </div>
        )
      ) : activeList.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          {activeTab === 'reviews' && 'You have not posted any reviews yet.'}
          {activeTab === 'liked' && 'You have not liked any reviews yet.'}
          {activeTab === 'bookmarked' && 'You have not bookmarked any reviews yet.'}
        </div>
      ) : (
        <div className="space-y-4">
          {activeList.map((review: any) => {
            const mediaList = Array.isArray(review.mediaUrls)
              ? review.mediaUrls.filter((u: string) => u && u.trim() !== '')
              : [];
            const firstMedia = mediaList[0] || '';
            const isVideo = firstMedia && /\.(mp4|webm|ogg|mov|m4v)$/i.test(firstMedia);
            const seatUrl = review.venueSlug
              ? `/venue/${review.venueSlug}/block/${encodeURIComponent(review.section)}/row/${encodeURIComponent(review.row)}/seat/${encodeURIComponent(review.seat)}`
              : '#';
            const isDeleted = !!review.deletedAt;

            return (
              <div
                key={review._id}
                className={`bg-[#141414] rounded-2xl border border-white/5 overflow-hidden ${isDeleted ? 'opacity-60' : ''}`}
              >
                <div className="flex gap-4 p-4">
                  <Link
                    href={seatUrl}
                    className="w-28 h-28 rounded-xl overflow-hidden bg-[#1a1a1a] flex-shrink-0 flex items-center justify-center"
                  >
                    {firstMedia ? (
                      isVideo ? (
                        <video src={firstMedia} muted playsInline className="w-full h-full object-cover" />
                      ) : (
                        <img src={firstMedia} alt="Review media" className="w-full h-full object-cover" />
                      )
                    ) : (
                      <ImageIcon className="w-6 h-6 text-gray-600" />
                    )}
                  </Link>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <Link href={seatUrl} className="text-sm font-bold text-white truncate hover:text-[#4ade80]">
                        {review.eventName}
                      </Link>
                      <div className="flex items-center gap-0.5 flex-shrink-0">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-3 h-3 ${i < (review.rating || 0) ? 'text-[#4ade80] fill-[#4ade80]' : 'text-gray-600'}`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-gray-400 text-xs mt-1 flex items-center gap-2">
                      <span className="truncate">
                        @{review.username || 'Anonymous'} · Block {review.section} · Row {review.row} · Seat {review.seat}
                      </span>
                      <ModerationBadge status={review.moderationStatus} />
                    </p>
                    <p className="text-gray-300 text-sm mt-1 truncate">{review.reviewText}</p>

                    <div className="flex items-center gap-4 mt-2 text-gray-500 text-xs">
                      <span className="flex items-center gap-1">
                        <Heart className="w-3 h-3" /> {review.likes || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <MessageSquare className="w-3 h-3" /> {review.comments || 0}
                      </span>
                      <span className="flex items-center gap-1">
                        <Bookmark className="w-3 h-3" /> {Array.isArray(review.bookmarkedBy) ? review.bookmarkedBy.length : 0}
                      </span>
                    </div>
                  </div>

                  {showDelete && !isDeleted && (
                    <div className="flex-shrink-0">
                      {confirmDeleteId === review._id ? (
                        <div className="flex flex-col gap-1">
                          <button
                            onClick={() => handleDelete(review._id)}
                            disabled={deletingId === review._id}
                            className="px-2 py-1 rounded-md bg-red-500 text-white text-xs font-bold hover:bg-red-600 disabled:opacity-50"
                          >
                            {deletingId === review._id ? '...' : 'Confirm'}
                          </button>
                          <button
                            onClick={() => setConfirmDeleteId(null)}
                            className="px-2 py-1 rounded-md bg-[#2a2a2a] text-white text-xs hover:bg-[#333]"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => setConfirmDeleteId(review._id)}
                          className="p-2 text-gray-500 hover:text-red-500 transition-colors"
                          aria-label="Delete review"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}