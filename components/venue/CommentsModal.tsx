"use client";

import { useState, useEffect } from 'react';
import { X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useRouter } from 'next/navigation';
import ReportButton from '@/components/ui/ReportButton';

interface CommentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  review: any;
  onCommentAdded: () => void;
  currentUserId: string | null;
}

function CommentItem({
  comment,
  isReply = false,
  onReply,
  currentUserId,
}: {
  comment: any;
  isReply?: boolean;
  onReply: (parentId: string, username: string) => void;
  currentUserId: string | null;
}) {
  const isOwn = currentUserId !== null && comment.userId === currentUserId;

  return (
    <div className={`flex gap-3 ${isReply ? 'ml-8 mt-3' : 'mt-4'}`}>
      <div className="w-8 h-8 rounded-full bg-[#2a2a2a] flex-shrink-0 flex items-center justify-center text-xs font-bold text-gray-400">
        {comment.username ? comment.username.charAt(0).toUpperCase() : 'A'}
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-gray-300">@{comment.username || 'Anonymous'}</span>
          <span className="text-[10px] text-gray-500">
            {comment.createdAt ? new Date(comment.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }) : ''}
          </span>
        </div>
        <p className="text-sm text-gray-300 mt-1">{comment.text}</p>

        <div className="flex items-center gap-4 mt-1.5">
          {!isReply && (
            <button
              onClick={() => onReply(comment._id, comment.username || 'Anonymous')}
              className="text-xs text-gray-500 hover:text-gray-300 font-medium"
            >
              Reply
            </button>
          )}
          {!isOwn && (
            <ReportButton targetType="comment" targetId={comment._id} size="sm" />
          )}
        </div>
      </div>
    </div>
  );
}

export default function CommentsModal({
  isOpen,
  onClose,
  review,
  onCommentAdded,
  currentUserId,
}: CommentsModalProps) {
  const router = useRouter();
  const [comments, setComments] = useState<any[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [replyTo, setReplyTo] = useState<{ id: string; username: string } | null>(null);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [showFullCaption, setShowFullCaption] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    async function fetchComments() {
      setIsLoadingComments(true);
      try {
        const res = await fetch(`/api/comments?reviewId=${review._id}`);
        const data = await res.json();
        if (data.success) {
          setComments(data.data);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoadingComments(false);
      }
    }
    fetchComments();
  }, [isOpen, review._id]);

  const handlePostComment = async () => {
    if (!newCommentText.trim() || isSubmittingComment) return;

    setIsSubmittingComment(true);
    try {
      const res = await fetch('/api/comments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reviewId: review._id,
          parentId: replyTo?.id || null,
          text: newCommentText,
        }),
      });

      if (res.status === 401) {
        const currentPath = window.location.pathname + window.location.search;
        router.push(`/sign-in?next=${encodeURIComponent(currentPath)}`);
        return;
      }

      const data = await res.json();

      if (data.success) {
        setComments([data.data, ...comments]);
        setNewCommentText('');
        setReplyTo(null);
        onCommentAdded();
      } else {
        alert("Failed to post comment: " + (data.error || 'Unknown error'));
      }
    } catch (err) {
      console.error(err);
      alert("Failed to post comment");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const topLevelComments = comments.filter(c => !c.parentId);
  const getReplies = (parentId: string) => comments.filter(c => c.parentId === parentId);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[200]"
            onClick={onClose}
          />

          <motion.div
            initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed bottom-0 left-0 w-full h-[75vh] md:h-[600px] md:max-w-lg md:left-1/2 md:-translate-x-1/2 md:rounded-2xl md:bottom-10 bg-[#141414] z-[201] flex flex-col border border-white/10 rounded-t-2xl"
          >
            <div className="flex items-center justify-between p-4 border-b border-white/5 flex-shrink-0">
              <h3 className="text-white font-bold text-lg">Comments</h3>
              <button onClick={onClose} className="p-2 bg-white/5 rounded-full hover:bg-white/10 text-gray-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 scrollbar-hide">

              <div className="bg-[#1a1a1a] p-3 rounded-xl border border-white/5 mb-6">
                <span className="text-xs font-bold text-gray-400 block mb-1">@{review.username || 'Anonymous'} wrote:</span>

                <p className={`text-sm text-gray-300 ${showFullCaption ? "" : "line-clamp-2"}`}>
                  {review.reviewText}
                </p>

                {review.reviewText && review.reviewText.length > 120 && (
                  <button
                    onClick={() => setShowFullCaption(!showFullCaption)}
                    className="text-[#4ade80] font-bold text-xs mt-1 hover:text-green-400 transition-colors"
                  >
                    {showFullCaption ? 'Show less' : 'Show more'}
                  </button>
                )}
              </div>

              {isLoadingComments ? (
                <div className="text-center text-gray-500 text-sm py-4">Loading comments...</div>
              ) : topLevelComments.length === 0 ? (
                <div className="text-center text-gray-500 text-sm py-10">No comments yet. Be the first!</div>
              ) : (
                topLevelComments.map(comment => (
                  <div key={comment._id}>
                    <CommentItem
                      comment={comment}
                      onReply={(id, username) => setReplyTo({ id, username })}
                      currentUserId={currentUserId}
                    />
                    {getReplies(comment._id).map(reply => (
                      <CommentItem
                        key={reply._id}
                        comment={reply}
                        isReply={true}
                        onReply={() => {}}
                        currentUserId={currentUserId}
                      />
                    ))}
                  </div>
                ))
              )}
            </div>

            <div className="p-4 border-t border-white/5 bg-[#141414] flex-shrink-0">
              {replyTo && (
                <div className="flex items-center justify-between text-xs text-gray-400 mb-2 bg-[#1a1a1a] px-3 py-1.5 rounded-lg">
                  <span>Replying to <strong>@{replyTo.username}</strong></span>
                  <button onClick={() => setReplyTo(null)} className="hover:text-white"><X className="w-3 h-3" /></button>
                </div>
              )}

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder={
                    replyTo
                      ? `Reply to @${replyTo.username}...`
                      : "Add a comment..."
                  }
                  value={newCommentText}
                  onChange={(e) => setNewCommentText(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handlePostComment()}
                  className="flex-1 bg-[#1a1a1a] text-white text-sm rounded-xl px-4 py-3 border border-white/5 focus:outline-none focus:ring-1 focus:ring-[#4ade80]"
                />
                <button
                  onClick={handlePostComment}
                  disabled={isSubmittingComment || !newCommentText.trim()}
                  className="bg-[#4ade80] text-black p-3 rounded-xl hover:bg-green-400 disabled:opacity-50 transition-colors"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}