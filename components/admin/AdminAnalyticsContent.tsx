"use client";

import { useEffect, useState, useCallback } from 'react';
import {
  Eye, Users, UserPlus, Activity, Heart, MessageSquare,
  TrendingUp, Globe, Smartphone, Clock, RefreshCw,
} from 'lucide-react';

type Range = '1h' | '24h' | '7d' | '30d';

interface AnalyticsData {
  range: Range;
  generatedAt: string;
  kpis: {
    totalViews: number;
    uniqueVisitors: number;
    activeUsers: number;
    newSignups: number;
    totalProfiles: number;
    totalReviews: number;
    totalComments: number;
  };
  viewsOverTime: Array<{ bucket: string; views: number; uniqueVisitors: number }>;
  topPages: Array<{ path: string; views: number; uniqueVisitors: number }>;
  pageTypes: Array<{ pageType: string; views: number }>;
  demographics: {
    countries: Array<{ country: string; views: number }>;
    devices: Array<{ device: string; views: number }>;
  };
  topVenues: Array<{ venue: string; views: number }>;
  engagement: { reviews: number; comments: number; likes: number };
  realtimeActivity: Array<{
    path: string | null;
    venueId: string | null;
    country: string | null;
    device: string | null;
    createdAt: string;
  }>;
}

const RANGES: Range[] = ['1h', '24h', '7d', '30d'];

function fmtNum(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  return n.toString();
}

function timeAgo(iso: string): string {
  const sec = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (sec < 60) return `${sec}s ago`;
  if (sec < 3600) return `${Math.floor(sec / 60)}m ago`;
  if (sec < 86400) return `${Math.floor(sec / 3600)}h ago`;
  return `${Math.floor(sec / 86400)}d ago`;
}

export default function AdminAnalyticsContent() {
  const [range, setRange] = useState<Range>('24h');
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (r: Range) => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/analytics?range=${r}`);
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      } else {
        setError(json.error || 'Failed to load analytics');
      }
    } catch {
      setError('Network error');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load(range);
  }, [range, load]);

  useEffect(() => {
    const timer = setInterval(() => load(range), 30_000);
    return () => clearInterval(timer);
  }, [range, load]);

  if (isLoading && !data) {
    return <div className="py-10 text-center text-gray-500 text-base">Loading analytics...</div>;
  }

  if (error && !data) {
    return (
      <div className="py-10 text-center">
        <p className="text-red-400 mb-4">{error}</p>
        <button onClick={() => load(range)} className="bg-[#4ade80] text-black px-4 py-2 rounded-lg font-bold">
          Retry
        </button>
      </div>
    );
  }

  if (!data) return null;

  const { kpis, viewsOverTime, topPages, pageTypes, demographics, topVenues, engagement, realtimeActivity } = data;
  const maxViews = Math.max(1, ...viewsOverTime.map(b => b.views));
  const totalPageTypeViews = pageTypes.reduce((sum, p) => sum + p.views, 0) || 1;

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-white">Analytics Overview</h1>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {RANGES.map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 md:px-4 py-1.5 md:py-2 rounded-lg text-xs md:text-sm font-bold transition-colors ${
                range === r ? 'bg-[#4ade80] text-black' : 'bg-[#1a1a1a] text-gray-400 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
          <button
            onClick={() => load(range)}
            className="p-2 rounded-lg bg-[#1a1a1a] text-gray-400 hover:text-white"
            aria-label="Refresh"
          >
            <RefreshCw className={`w-4 h-4 md:w-5 md:h-5 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <KpiCard icon={<Eye className="w-4 h-4 md:w-5 md:h-5" />} label="Total Page Views" value={fmtNum(kpis.totalViews)} />
        <KpiCard icon={<Users className="w-4 h-4 md:w-5 md:h-5" />} label="Unique Visitors" value={fmtNum(kpis.uniqueVisitors)} />
        <KpiCard icon={<UserPlus className="w-4 h-4 md:w-5 md:h-5" />} label="New Signups" value={fmtNum(kpis.newSignups)} />
        <KpiCard icon={<Activity className="w-4 h-4 md:w-5 md:h-5" />} label="Active Users (last hour)" value={fmtNum(kpis.activeUsers)} />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <KpiCard icon={<Users className="w-4 h-4 md:w-5 md:h-5" />} label="Total Users" value={fmtNum(kpis.totalProfiles)} />
        <KpiCard icon={<MessageSquare className="w-4 h-4 md:w-5 md:h-5" />} label="Total Reviews" value={fmtNum(kpis.totalReviews)} />
        <KpiCard icon={<MessageSquare className="w-4 h-4 md:w-5 md:h-5" />} label="Total Comments" value={fmtNum(kpis.totalComments)} />
        <KpiCard icon={<Heart className="w-4 h-4 md:w-5 md:h-5" />} label="Engagement (range)" value={`${engagement.reviews}R · ${engagement.comments}C · ${engagement.likes}L`} />
      </div>

      {/* Views Over Time Chart */}
      <div className="bg-[#141414] rounded-2xl border border-white/5 p-4 md:p-6 mb-6">
        <h2 className="text-white font-bold text-base md:text-lg mb-4">Page Views Over Time</h2>
        {viewsOverTime.length === 0 ? (
          <p className="text-gray-500 text-sm md:text-base">No data in this range.</p>
        ) : (
          <div className="flex items-end gap-1 overflow-x-auto">
            {viewsOverTime.map((b) => (
              <div key={b.bucket} className="flex-1 min-w-[16px] flex flex-col items-center group">
                <div className="w-full h-40 md:h-52 flex items-end">
                  <div
                    className="w-full bg-[#4ade80] rounded-t transition-all hover:bg-green-400"
                    style={{ height: `${(b.views / maxViews) * 100}%`, minHeight: '3px' }}
                    title={`${b.bucket}: ${b.views} views, ${b.uniqueVisitors} unique`}
                  />
                </div>
                <span className="text-[10px] md:text-xs text-gray-500 truncate w-full text-center mt-1">
                  {b.bucket.slice(-5)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Two-column */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-[#141414] rounded-2xl border border-white/5 p-4 md:p-6">
          <h2 className="text-white font-bold text-base md:text-lg mb-4">Top Pages</h2>
          {topPages.length === 0 ? (
            <p className="text-gray-500 text-sm md:text-base">No page data yet.</p>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {topPages.slice(0, 10).map((p) => (
                <div key={p.path} className="flex items-center justify-between text-sm md:text-base gap-3">
                  <span className="text-gray-300 truncate flex-1 break-all">{p.path}</span>
                  <span className="text-[#4ade80] font-bold flex-shrink-0">{fmtNum(p.views)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#141414] rounded-2xl border border-white/5 p-4 md:p-6">
          <h2 className="text-white font-bold text-base md:text-lg mb-4">Traffic by Page Type</h2>
          {pageTypes.length === 0 ? (
            <p className="text-gray-500 text-sm md:text-base">No data yet.</p>
          ) : (
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {pageTypes.map((p) => (
                <div key={p.pageType}>
                  <div className="flex items-center justify-between text-sm md:text-base mb-1">
                    <span className="text-gray-300 truncate">{p.pageType}</span>
                    <span className="text-gray-400 text-xs md:text-sm flex-shrink-0 ml-2">
                      {fmtNum(p.views)} ({Math.round((p.views / totalPageTypeViews) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#4ade80] rounded-full"
                      style={{ width: `${(p.views / totalPageTypeViews) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Demographics + Top Venues */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="bg-[#141414] rounded-2xl border border-white/5 p-4 md:p-6">
          <h2 className="text-white font-bold text-base md:text-lg mb-4 flex items-center gap-2">
            <Globe className="w-4 h-4 md:w-5 md:h-5" /> Top Countries
          </h2>
          {demographics.countries.length === 0 ? (
            <p className="text-gray-500 text-sm md:text-base">No country data yet.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {demographics.countries.map((c) => (
                <div key={c.country} className="flex items-center justify-between text-sm md:text-base">
                  <span className="text-gray-300">{c.country}</span>
                  <span className="text-[#4ade80] font-bold">{fmtNum(c.views)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#141414] rounded-2xl border border-white/5 p-4 md:p-6">
          <h2 className="text-white font-bold text-base md:text-lg mb-4 flex items-center gap-2">
            <Smartphone className="w-4 h-4 md:w-5 md:h-5" /> Device Type
          </h2>
          {demographics.devices.length === 0 ? (
            <p className="text-gray-500 text-sm md:text-base">No device data yet.</p>
          ) : (
            <div className="space-y-2">
              {demographics.devices.map((d) => (
                <div key={d.device} className="flex items-center justify-between text-sm md:text-base">
                  <span className="text-gray-300 capitalize">{d.device}</span>
                  <span className="text-[#4ade80] font-bold">{fmtNum(d.views)}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#141414] rounded-2xl border border-white/5 p-4 md:p-6">
          <h2 className="text-white font-bold text-base md:text-lg mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 md:w-5 md:h-5" /> Top Venues (48h)
          </h2>
          {topVenues.length === 0 ? (
            <p className="text-gray-500 text-sm md:text-base">No venue data yet.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {topVenues.map((v) => (
                <div key={v.venue} className="flex items-center justify-between text-sm md:text-base gap-2">
                  <span className="text-gray-300 truncate flex-1">{v.venue}</span>
                  <span className="text-[#4ade80] font-bold flex-shrink-0">{fmtNum(v.views)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Realtime Activity */}
      <div className="bg-[#141414] rounded-2xl border border-white/5 p-4 md:p-6">
        <h2 className="text-white font-bold text-base md:text-lg mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 md:w-5 md:h-5" /> Real-Time Activity (last hour)
        </h2>
        {realtimeActivity.length === 0 ? (
          <p className="text-gray-500 text-sm md:text-base">No activity in the last hour.</p>
        ) : (
          <div className="space-y-2">
            {realtimeActivity.map((a, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 text-xs md:text-sm py-1 border-b border-white/5 last:border-0">
                <span className="text-gray-400 truncate flex-1">
                  {a.path || `/venue/${a.venueId || '—'}`}
                </span>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="text-gray-600">{a.country || '—'}</span>
                  <span className="text-gray-600">{a.device || '—'}</span>
                  <span className="text-gray-500">{timeAgo(a.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function KpiCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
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