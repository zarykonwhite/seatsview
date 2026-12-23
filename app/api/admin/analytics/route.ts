import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import ViewEvent from '@/models/ViewEvent';
import Profile from '@/models/Profile';
import Review from '@/models/Review';
import Comment from '@/models/Comment';
import Venue from '@/models/Venue';
import { requireModerator } from '@/lib/admin';

export const dynamic = 'force-dynamic';

type Range = '1h' | '24h' | '7d' | '30d';

const RANGE_MS: Record<Range, number> = {
  '1h': 60 * 60 * 1000,
  '24h': 24 * 60 * 60 * 1000,
  '7d': 7 * 24 * 60 * 60 * 1000,
  '30d': 30 * 24 * 60 * 60 * 1000,
};

function rangeStart(range: Range): Date {
  return new Date(Date.now() - RANGE_MS[range]);
}

function bucketSize(range: Range): 'hour' | 'day' {
  return range === '1h' || range === '24h' ? 'hour' : 'day';
}

export async function GET(request: Request) {
  try {
    // 1. Auth — moderator or admin only
    const ctx = await requireModerator();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    await connectToDatabase();
    const { searchParams } = new URL(request.url);
    const rawRange = searchParams.get('range') as Range | null;
    const range: Range = rawRange && rawRange in RANGE_MS ? rawRange : '24h';
    const since = rangeStart(range);
    const bucket = bucketSize(range);

    // 2. Run aggregations in parallel
    const [
      totalViews,
      uniqueVisitors,
      activeUsers,
      newSignups,
      viewsOverTime,
      topPages,
      pageTypes,
      demographics,
      topVenues,
      engagement,
      realtimeActivity,
    ] = await Promise.all([
      // Total page views in range
      ViewEvent.countDocuments({ createdAt: { $gte: since } }),

      // Unique visitors (distinct ipHash) in range
      ViewEvent.distinct('ipHash', { createdAt: { $gte: since } }).then(a => a.length),

      // Active users = distinct ipHash in last hour
      ViewEvent.distinct('ipHash', {
        createdAt: { $gte: new Date(Date.now() - 60 * 60 * 1000) },
      }).then(a => a.length),

      // New signups in range
      Profile.countDocuments({ createdAt: { $gte: since } }),

      // Views over time (bucketed by hour/day)
      ViewEvent.aggregate([
        { $match: { createdAt: { $gte: since } } },
        {
          $group: {
            _id: {
              $dateToString: {
                format: bucket === 'hour' ? '%Y-%m-%d %H:00' : '%Y-%m-%d',
                date: '$createdAt',
              },
            },
            views: { $sum: 1 },
            uniqueIps: { $addToSet: '$ipHash' },
          },
        },
        {
          $project: {
            _id: 0,
            bucket: '$_id',
            views: 1,
            uniqueVisitors: { $size: '$uniqueIps' },
          },
        },
        { $sort: { bucket: 1 } },
      ]),

      // Top pages by URL
      ViewEvent.aggregate([
        { $match: { createdAt: { $gte: since }, path: { $nin: [null, ''] } } },
        {
          $group: {
            _id: '$path',
            views: { $sum: 1 },
            uniqueIps: { $addToSet: '$ipHash' },
          },
        },
        {
          $project: {
            _id: 0,
            path: '$_id',
            views: 1,
            uniqueVisitors: { $size: '$uniqueIps' },
          },
        },
        { $sort: { views: -1 } },
        { $limit: 20 },
      ]),

      // Traffic by page type (derived from path)
      ViewEvent.aggregate([
        { $match: { createdAt: { $gte: since }, path: { $nin: [null, ''] } } },
        {
          $group: {
            _id: {
              $switch: {
                branches: [
                  { case: { $eq: ['$path', '/'] }, then: 'Homepage' },
                  { case: { $regexMatch: { input: '$path', regex: /^\/venue\/[^/]+\/block\/[^/]+\/row\/[^/]+\/seat\// } }, then: 'Seat View' },
                  { case: { $regexMatch: { input: '$path', regex: /^\/venue\/[^/]+\/block\/[^/]+\/row\// } }, then: 'Row View' },
                  { case: { $regexMatch: { input: '$path', regex: /^\/venue\/[^/]+\/block\// } }, then: 'Block / Section' },
                  { case: { $regexMatch: { input: '$path', regex: /^\/venue\/[^/]+/ } }, then: 'Venue Page' },
                  { case: { $regexMatch: { input: '$path', regex: /^\/search/ } }, then: 'Search' },
                  { case: { $regexMatch: { input: '$path', regex: /^\/profile/ } }, then: 'Profile' },
                  { case: { $regexMatch: { input: '$path', regex: /^\/add/ } }, then: 'Upload Form' },
                ],
                default: 'Other',
              },
            },
            views: { $sum: 1 },
          },
        },
        { $project: { _id: 0, pageType: '$_id', views: 1 } },
        { $sort: { views: -1 } },
      ]),

      // Demographics — country + device
      ViewEvent.aggregate([
        { $match: { createdAt: { $gte: since } } },
        {
          $facet: {
            countries: [
              { $match: { country: { $ne: null } } },
              { $group: { _id: '$country', views: { $sum: 1 } } },
              { $sort: { views: -1 } },
              { $limit: 10 },
              { $project: { _id: 0, country: '$_id', views: 1 } },
            ],
            devices: [
              { $group: { _id: '$device', views: { $sum: 1 } } },
              { $sort: { views: -1 } },
              { $project: { _id: 0, device: '$_id', views: 1 } },
            ],
          },
        },
      ]).then(res => res[0] || { countries: [], devices: [] }),

      // Top venues by 48h views
      ViewEvent.aggregate([
        { $match: { createdAt: { $gte: new Date(Date.now() - 48 * 60 * 60 * 1000) } } },
        { $group: { _id: '$venueId', views: { $sum: 1 } } },
        { $sort: { views: -1 } },
        { $limit: 10 },
        { $project: { _id: 0, venue: '$_id', views: 1 } },
      ]),

      // Engagement counts in range
      Promise.all([
        Review.countDocuments({ createdAt: { $gte: since } }),
        Comment.countDocuments({ createdAt: { $gte: since } }),
        Review.aggregate([
          { $match: { createdAt: { $gte: since } } },
          { $group: { _id: null, totalLikes: { $sum: { $ifNull: ['$likes', 0] } } } },
        ]).then(r => r[0]?.totalLikes || 0),
      ]).then(([reviews, comments, likes]) => ({ reviews, comments, likes })),

      // Realtime activity — last 20 events
      ViewEvent.find({ createdAt: { $gte: new Date(Date.now() - 60 * 60 * 1000) } })
        .sort({ createdAt: -1 })
        .limit(20)
        .select('path venueId createdAt country device')
        .lean(),
    ]);

    // Also grab total counts (all-time) for the KPI cards
    const [totalProfiles, totalReviews, totalComments] = await Promise.all([
      Profile.countDocuments(),
      Review.countDocuments(),
      Comment.countDocuments(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        range,
        generatedAt: new Date().toISOString(),
        kpis: {
          totalViews,
          uniqueVisitors,
          activeUsers,
          newSignups,
          totalProfiles,
          totalReviews,
          totalComments,
        },
        viewsOverTime,
        topPages,
        pageTypes: pageTypes as Array<{ pageType: string; views: number }>,
        demographics,
        topVenues,
        engagement,
        realtimeActivity,
      },
    });
  } catch (error: any) {
    console.error('[ADMIN ANALYTICS ERROR]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}