"use client";

import { useState, useEffect, useCallback } from 'react';
import { 
  Flag, Check, X, Trash2, RefreshCw, MessageSquare, Star,
  Image as ImageIcon, AlertTriangle, ExternalLink
} from 'lucide-react';

interface FlaggedData {
  flaggedReviews: any[];
  flaggedComments: any[];
  pendingReports: any[];
  counts: {
    flaggedReviews: number;
    flaggedComments: number;
    pendingReports: number;
    softDeleted: number;
  };
}

export default function AdminFlaggedContent() {
  const [data, setData] = useState<FlaggedData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'reviews' | 'comments' | 'reports'>('reviews');
  const [acting, setActing] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/flagged-content');
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      } else {
        setError(json.error || 'Failed to load');
      }
    } catch {
      setError('Network error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const act = async (targetType: string, targetId: string, action: string) => {
    setActing(`${targetType}:${targetId}:${action}`);
    try {
      const res = await fetch('/api/admin/flagged-content', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType, targetId, action }),
      });
      const json = await res.json();
      if (json.success) {
        await load();
      } else {
        alert('Action failed: ' + (json.error || 'Unknown error'));
      }
    } catch {
      alert('Network error — try again');
    } finally {
      setActing(null);
    }
  };

  if (isLoading && !data) {
    return <div className="py-10 text-center text-gray-500">Loading moderation queue...</div>;
  }

  if (error && !data) {
    return (
      <div className="py-10 text-center">
        <p className="text-red-400 mb-4">{error}</p>
        <button onClick={load} className="bg-[#4ade80] text-black px-4 py-2 rounded-lg font-bold">
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  const { flaggedReviews, flaggedComments, pendingReports, counts } = data;

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Flagged Content</h1>
          <p className="text-gray-500 text-sm mt-1">Moderation queue — approve, reject, or dismiss</p>
        </div>
        <button
          onClick={load}
          className="p-2 rounded-lg bg-[#1a1a1a] text-gray-400 hover:text-white self-start sm:self-auto"
          aria-label="Refresh"
        >
          <RefreshCw className={`w-4 h-4 md:w-5 md:h-5 ${isLoading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <KpiCard icon={<Flag className="w-4 h-4" />} label="Flagged Reviews" value={counts.flaggedReviews} />
        <KpiCard icon={<MessageSquare className="w-4 h-4" />} label="Flagged Comments" value={counts.flaggedComments} />
        <KpiCard icon={<AlertTriangle className="w-4 h-4" />} label="Pending Reports" value={counts.pendingReports} />
        <KpiCard icon={<Trash2 className="w-4 h-4" />} label="Soft-Deleted" value={counts.softDeleted} />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto scrollbar-hide">
        <TabButton active={activeTab === 'reviews'} onClick={() => setActiveTab('reviews')}>
          Reviews ({counts.flaggedReviews})
        </TabButton>
        <TabButton active={activeTab === 'comments'} onClick={() => setActiveTab('comments')}>
          Comments ({counts.flaggedComments})
        </TabButton>
        <TabButton active={activeTab === 'reports'} onClick={() => setActiveTab('reports')}>
          Reports ({counts.pendingReports})
        </TabButton>
      </div>

      {/* Content */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          {flaggedReviews.length === 0 ? (
            <EmptyState message="No flagged reviews — clean queue!" />
          ) : (
            flaggedReviews.map((review) => (
              <div key={review._id} className="bg-[#141414] rounded-2xl border border-white/5 p-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-white truncate">{review.eventName}</span>
                      <StatusBadge status={review.moderationStatus} />
                    </div>
                    <p className="text-gray-400 text-xs mb-1">
                      @{review.username || 'Anonymous'} · Block {review.section} · Row {review.row} · Seat {review.seat}
                    </p>
                    <p className="text-gray-300 text-sm line-clamp-3">{review.reviewText}</p>

                    {review.moderationFlags && review.moderationFlags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {review.moderationFlags.map((flag: string, i: number) => (
                          <span key={i} className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full">
                            {flag}
                          </span>
                        ))}
                      </div>
                    )}

                    {Array.isArray(review.mediaUrls) && review.mediaUrls.length > 0 && (
                      <div className="flex gap-2 mt-3">
                        {review.mediaUrls.slice(0, 3).map((url: string, i: number) => {
                          const isVideo = /\.(mp4|webm|ogg|mov|m4v)$/i.test(url);
                          return (
                            <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-lg overflow-hidden bg-[#1a1a1a] border border-white/5">
                              {isVideo ? (
                                <div className="w-full h-full flex items-center justify-center text-[#4ade80] text-[10px] font-bold">VIDEO</div>
                              ) : (
                                <img src={url} alt="media" className="w-full h-full object-cover" />
                              )}
                            </a>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col gap-2 flex-shrink-0">
                    <ActionButton
                      icon={<Check className="w-4 h-4" />}
                      label="Approve"
                      color="green"
                      disabled={acting !== null}
                      onClick={() => act('review', review._id, 'approve')}
                    />
                    <ActionButton
                      icon={<X className="w-4 h-4" />}
                      label="Reject"
                      color="red"
                      disabled={acting !== null}
                      onClick={() => act('review', review._id, 'reject')}
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'comments' && (
        <div className="space-y-4">
          {flaggedComments.length === 0 ? (
            <EmptyState message="No flagged comments — clean queue!" />
          ) : (
            flaggedComments.map((comment) => (
              <div key={comment._id} className="bg-[#141414] rounded-2xl border border-white/5 p-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-white">@{comment.username || 'Anonymous'}</span>
                      <StatusBadge status={comment.moderationStatus} />
                    </div>
                    <p className="text-gray-300 text-sm">{comment.text}</p>

                    {comment.moderationFlags && comment.moderationFlags.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {comment.moderationFlags.map((flag: string, i: number) => (
                          <span key={i} className="text-[10px] bg-red-500/10 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full">
                            {flag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="flex sm:flex-col gap-2 flex-shrink-0">
                    <ActionButton
                      icon={<Check className="w-4 h-4" />}
                      label="Approve"
                      color="green"
                      disabled={acting !== null}
                      onClick={() => act('comment', comment._id, 'approve')}
                    />
                    <ActionButton
                      icon={<X className="w-4 h-4" />}
                      label="Reject"
                      color="red"
                      disabled={acting !== null}
                      onClick={() => act('comment', comment._id, 'reject')}
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'reports' && (
        <div className="space-y-4">
          {pendingReports.length === 0 ? (
            <EmptyState message="No pending reports — clean queue!" />
          ) : (
            pendingReports.map((report) => (
              <div key={report._id} className="bg-[#141414] rounded-2xl border border-white/5 p-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-sm font-bold text-white capitalize">{report.reason.replace('_', ' ')}</span>
                      <span className="text-[10px] bg-[#4ade80]/10 text-[#4ade80] border border-[#4ade80]/20 px-2 py-0.5 rounded-full">
                        {report.targetType}
                      </span>
                    </div>
                    <p className="text-gray-400 text-xs mb-1">
                      Reported by @{report.reportedByName || 'Anonymous'}
                      {report.details && ` · "${report.details}"`}
                    </p>
                    <p className="text-gray-500 text-xs">
                      Target ID: <code className="text-gray-400">{report.targetId}</code>
                    </p>
                  </div>

                  <div className="flex sm:flex-col gap-2 flex-shrink-0">
                    <ActionButton
                      icon={<X className="w-4 h-4" />}
                      label="Dismiss"
                      color="gray"
                      disabled={acting !== null}
                      onClick={() => act('report', report._id, 'dismiss')}
                    />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ─── Small components ────────────────────────────────────────────────────────

function KpiCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: number }) {
  return (
    <div className="bg-[#141414] rounded-2xl border border-white/5 p-4 md:p-5">
      <div className="flex items-center gap-2 text-gray-500 text-xs md:text-sm mb-2">
        <span className="text-[#4ade80] flex-shrink-0">{icon}</span>
        <span className="truncate">{label}</span>
      </div>
      <p className="text-white text-2xl md:text-3xl font-bold">{value}</p>
    </div>
  );
}

function TabButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-colors ${
        active ? 'bg-[#4ade80] text-black' : 'bg-[#1a1a1a] text-gray-400 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

function StatusBadge({ status }: { status: string }) {
  const colors: Record<string, string> = {
    flagged: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    pending: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    approved: 'bg-green-500/10 text-green-400 border-green-500/20',
    rejected: 'bg-red-500/10 text-red-400 border-red-500/20',
  };
  return (
    <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full border ${colors[status] || 'bg-gray-500/10 text-gray-400 border-gray-500/20'}`}>
      {status}
    </span>
  );
}

function ActionButton({
  icon, label, color, disabled, onClick,
}: {
  icon: React.ReactNode; label: string; color: 'green' | 'red' | 'gray'; disabled: boolean; onClick: () => void;
}) {
  const styles = {
    green: 'bg-[#4ade80]/10 text-[#4ade80] hover:bg-[#4ade80]/20 border-[#4ade80]/30',
    red: 'bg-red-500/10 text-red-400 hover:bg-red-500/20 border-red-500/30',
    gray: 'bg-gray-500/10 text-gray-400 hover:bg-gray-500/20 border-gray-500/30',
  };
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold border transition-colors disabled:opacity-50 ${styles[color]}`}
    >
      {icon}
      {label}
    </button>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-16 bg-[#141414] rounded-2xl border border-white/5">
      <Flag className="w-10 h-10 text-gray-600 mx-auto mb-3" />
      <p className="text-gray-500 text-sm">{message}</p>
    </div>
  );
}