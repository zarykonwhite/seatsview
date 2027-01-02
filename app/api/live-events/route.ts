import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import SiteContent from '@/models/SiteContent';
import Venue from '@/models/Venue';
import { getVenuesWithStats } from '@/lib/venueUtils';

export const dynamic = 'force-dynamic';

/**
 * Convert a date (YYYY-MM-DD) + time (HH:mm) in a given IANA timezone
 * into an absolute UTC timestamp (ms).
 *
 * Uses the browser/Node Intl API — no dependencies.
 * Returns NaN if the timezone is invalid.
 */
function zonedTimeToUtc(date: string, time: string, timeZone: string): number {
  try {
    // Build an initial guess in UTC with the same wall-clock numbers.
    const [y, m, d] = date.split('-').map(Number);
    const [hh, mm] = time.split(':').map(Number);
    const guess = Date.UTC(y, m - 1, d, hh, mm, 0, 0);

    // Ask Intl what wall-clock time that guess corresponds to in the target zone.
    const fmt = new Intl.DateTimeFormat('en-US', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });

    const parts = fmt.formatToParts(new Date(guess));
    const get = (type: string) => parts.find((p) => p.type === type)?.value || '0';

    // Wall-clock time in the zone for the guess:
    const zYear = Number(get('year'));
    const zMonth = Number(get('month'));
    const zDay = Number(get('day'));
    const zHour = Number(get('hour')) % 24;
    const zMinute = Number(get('minute'));

    const zonedGuess = Date.UTC(zYear, zMonth - 1, zDay, zHour, zMinute, 0, 0);

    // The offset between "guess" and the actual zoned wall-clock:
    const offsetMs = guess - zonedGuess;

    // Adjust the guess by the offset to get the true UTC time.
    return guess + offsetMs;
  } catch {
    return NaN;
  }
}

/**
 * Given a session (with dates list) and "now", compute:
 * - liveNow: is now inside any date's start→end window?
 * - claimable: is now inside any date's (start-1hr → end+1hr) claim window?
 * - currentDate: the date entry that is currently claimable (or null)
 */
function evaluateSession(session: any, nowMs: number) {
  const tz: string = session.timezone;
  const dates: any[] = Array.isArray(session.dates) ? session.dates : [];

  let liveNow = false;
  let claimable = false;
  let currentDate: any = null;

  for (const d of dates) {
    const startMs = zonedTimeToUtc(d.date, d.startTime, tz);
    const endMs = zonedTimeToUtc(d.date, d.endTime, tz);
    if (Number.isNaN(startMs) || Number.isNaN(endMs)) continue;

    // LIVE NOW badge = inside start → end
    if (nowMs >= startMs && nowMs <= endMs) {
      liveNow = true;
    }

    // Claim window = start - 1hr → end + 1hr
    const claimStart = startMs - 60 * 60 * 1000;
    const claimEnd = endMs + 60 * 60 * 1000;

    if (nowMs >= claimStart && nowMs <= claimEnd) {
      claimable = true;
      if (!currentDate) currentDate = d;
    }
  }

  return { liveNow, claimable, currentDate };
}

/**
 * GET /api/live-events
 * Query params:
 *  - ?limit=5  → return only the N closest events (homepage carousel)
 *  - (no param) → return all events (Live Events page)
 *
 * Returns each session enriched with venue stats and live status.
 */
export async function GET(request: Request) {
  try {
    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const limitParam = searchParams.get('limit');
    const limit = limitParam ? Math.max(0, Math.min(50, parseInt(limitParam, 10) || 0)) : 0;

    // 1. Fetch the superHero section (Live Event Sessions)
    const doc: any = await SiteContent.findOne({ key: 'superHero' }).lean();
    const sessions: any[] = Array.isArray(doc?.data) ? doc.data : [];

    if (sessions.length === 0) {
      return NextResponse.json({ success: true, data: [] });
    }

    // 2. Gather all venue names used by sessions → fetch venue stats once
    const venueNames = Array.from(
      new Set(sessions.map((s: any) => s.venueName).filter(Boolean))
    );

    const rawVenues = await Venue.find({ name: { $in: venueNames } }).lean();
    const venuesWithStats = await getVenuesWithStats(rawVenues);
    const statsByName: Record<string, any> = {};
    venuesWithStats.forEach((v: any) => {
      statsByName[v.name] = v;
    });

    // 3. Enrich + evaluate each session
    const nowMs = Date.now();
    const enriched = sessions.map((s: any) => {
      const venueStats = statsByName[s.venueName] || null;
      const status = evaluateSession(s, nowMs);

      // Sort dates ascending for display
      const sortedDates = [...(s.dates || [])].sort((a: any, b: any) =>
        `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`)
      );

      return {
        id: s.id,
        eventName: s.eventName,
        venueName: s.venueName,
        venueSlug: venueStats?.slug || null,
        venueLocation: venueStats?.location || null,
        venueCapacity: venueStats?.displayCapacity || 0,
        venueRating: venueStats?.realRating || 0,
        venueReviewCount: venueStats?.realReviewCount || 0,
        venueLikes: venueStats?.realLikes || 0,

        mediaUrl: s.mediaUrl,
        heading: s.heading || '',
        subtitle: s.subtitle || '',
        buttonLabel: s.buttonLabel || '',
        buttonLink: s.buttonLink || '',
        highlights: s.highlights || [],

        dates: sortedDates,
        timezone: s.timezone,
        latitude: s.latitude,
        longitude: s.longitude,
        radiusMeters: s.radiusMeters || 500,

        liveNow: status.liveNow,
        claimable: status.claimable,
        currentDate: status.currentDate,
      };
    });

    // 4. Sort: live/claimable first, then by nearest upcoming date
    const sorted = enriched.sort((a: any, b: any) => {
      // Live now / claimable ahead of everything
      if (a.liveNow !== b.liveNow) return a.liveNow ? -1 : 1;
      if (a.claimable !== b.claimable) return a.claimable ? -1 : 1;

      // Then by the earliest upcoming date (relative to now)
      const nextA = a.dates.find((d: any) => {
        const endMs = zonedTimeToUtc(d.date, d.endTime, a.timezone);
        return endMs >= nowMs;
      }) || a.dates[a.dates.length - 1];
      const nextB = b.dates.find((d: any) => {
        const endMs = zonedTimeToUtc(d.date, d.endTime, b.timezone);
        return endMs >= nowMs;
      }) || b.dates[b.dates.length - 1];

      const tA = nextA ? zonedTimeToUtc(nextA.date, nextA.startTime, a.timezone) : Infinity;
      const tB = nextB ? zonedTimeToUtc(nextB.date, nextB.startTime, b.timezone) : Infinity;
      return tA - tB;
    });

    // 5. Apply limit (homepage carousel = 5)
    const result = limit > 0 ? sorted.slice(0, limit) : sorted;

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    console.error('[LIVE EVENTS GET ERROR]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}