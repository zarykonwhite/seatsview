import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import SiteContent from '@/models/SiteContent';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

// ─── Geo helpers ─────────────────────────────────────────────────────────────

/** Haversine distance in meters between two lat/lng points. */
function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371000; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;

  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Convert a date (YYYY-MM-DD) + time (HH:mm) in a given IANA timezone
 * into an absolute UTC timestamp (ms). Returns NaN on invalid tz.
 */
function zonedTimeToUtc(date: string, time: string, timeZone: string): number {
  try {
    const [y, m, d] = date.split('-').map(Number);
    const [hh, mm] = time.split(':').map(Number);
    const guess = Date.UTC(y, m - 1, d, hh, mm, 0, 0);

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

    const zonedGuess = Date.UTC(
      Number(get('year')),
      Number(get('month')) - 1,
      Number(get('day')),
      Number(get('hour')) % 24,
      Number(get('minute')),
      0,
      0
    );

    return guess + (guess - zonedGuess);
  } catch {
    return NaN;
  }
}

/**
 * POST /api/live-verify
 * Body: { venueName: string, latitude: number, longitude: number }
 *
 * Auth: must be logged in (the review will be posted as this user).
 *
 * Returns:
 *  { success: true, data: {
 *      verified: boolean,          // GPS within radius
 *      liveNow: boolean,           // inside any date's start→end
 *      claimable: boolean,         // inside any date's (start-1hr → end+1hr)
 *      eventName: string | null,
 *      eventDate: string | null,   // YYYY-MM-DD of the claimable date
 *      startTime, endTime: string | null,
 *      details: string | null,     // per-date description
 *      distanceMeters: number,
 *      radiusMeters: number,
 *      reason: string | null,      // why not verified/claimable
 *  }}
 */
export async function POST(request: Request) {
  try {
    // 1. Auth — must be signed in
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Not authenticated' },
        { status: 401 }
      );
    }

    await connectToDatabase();
    const body = await request.json();

    const venueName = typeof body?.venueName === 'string' ? body.venueName.trim() : '';
    const lat = typeof body?.latitude === 'number' ? body.latitude : NaN;
    const lng = typeof body?.longitude === 'number' ? body.longitude : NaN;

    if (!venueName || !isFinite(lat) || !isFinite(lng)) {
      return NextResponse.json(
        { success: false, error: 'venueName, latitude, and longitude are required' },
        { status: 400 }
      );
    }

    // 2. Find the session for this venue
    const doc: any = await SiteContent.findOne({ key: 'superHero' }).lean();
    const sessions: any[] = Array.isArray(doc?.data) ? doc.data : [];
    const matching = sessions.filter((s: any) => s.venueName === venueName);

    if (matching.length === 0) {
      return NextResponse.json({
        success: true,
        data: {
          verified: false,
          liveNow: false,
          claimable: false,
          eventName: null,
          eventDate: null,
          startTime: null,
          endTime: null,
          details: null,
          distanceMeters: null,
          radiusMeters: null,
          reason: 'No live event session is configured for this venue.',
        },
      });
    }

    // 3. Evaluate each matching session for GPS + window
    const nowMs = Date.now();

    // Prefer a session that is claimable right now; else the nearest by GPS
    let best:
      | {
          session: any;
          date: any;
          distance: number;
          verified: boolean;
          liveNow: boolean;
          claimable: boolean;
        }
      | null = null;

    for (const s of matching) {
      const sLat = Number(s.latitude);
      const sLng = Number(s.longitude);
      const radius = Number(s.radiusMeters) || 500;
      if (!isFinite(sLat) || !isFinite(sLng)) continue;

      const distance = haversineMeters(lat, lng, sLat, sLng);
      const verified = distance <= radius;

      const dates: any[] = Array.isArray(s.dates) ? s.dates : [];
      for (const d of dates) {
        const startMs = zonedTimeToUtc(d.date, d.startTime, s.timezone);
        const endMs = zonedTimeToUtc(d.date, d.endTime, s.timezone);
        if (Number.isNaN(startMs) || Number.isNaN(endMs)) continue;

        const liveNow = nowMs >= startMs && nowMs <= endMs;
        const claimStart = startMs - 60 * 60 * 1000;
        const claimEnd = endMs + 60 * 60 * 1000;
        const claimable = nowMs >= claimStart && nowMs <= claimEnd;

        // Prefer: claimable + verified > claimable > verified > anything
        const score =
          (claimable ? 2 : 0) + (verified ? 1 : 0);

        if (!best) {
          best = { session: s, date: d, distance, verified, liveNow, claimable };
        } else {
          const bestScore =
            (best.claimable ? 2 : 0) + (best.verified ? 1 : 0);
          if (score > bestScore) {
            best = { session: s, date: d, distance, verified, liveNow, claimable };
          }
        }
      }
    }

    if (!best) {
      return NextResponse.json({
        success: true,
        data: {
          verified: false,
          liveNow: false,
          claimable: false,
          eventName: matching[0].eventName,
          eventDate: null,
          startTime: null,
          endTime: null,
          details: null,
          distanceMeters: null,
          radiusMeters: matching[0].radiusMeters || 500,
          reason: 'No valid event dates are configured.',
        },
      });
    }

    const { session, date, distance, verified, liveNow, claimable } = best;

    // 4. Build the response with a helpful reason if not verified/claimable
    let reason: string | null = null;
    if (!verified) {
      reason = `You are ${Math.round(distance)} m away from the venue — you must be within ${session.radiusMeters || 500} m.`;
    } else if (!claimable) {
      reason = 'You are at the venue, but no live event window is active right now.';
    }

    return NextResponse.json({
      success: true,
      data: {
        verified,
        liveNow,
        claimable,
        eventName: session.eventName,
        eventDate: date.date,
        startTime: date.startTime,
        endTime: date.endTime,
        details: date.details || '',
        timezone: session.timezone,
        distanceMeters: Math.round(distance),
        radiusMeters: session.radiusMeters || 500,
        reason,
      },
    });
  } catch (error: any) {
    console.error('[LIVE VERIFY ERROR]:', error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}