import Header from '@/components/ui/Header';
import UploadForm from '@/components/forms/UploadForm';
import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import SiteContent from '@/models/SiteContent';

export const dynamic = 'force-dynamic';

/** Local (date, HH:mm, timezone) → UTC ms. */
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
    const get = (t: string) => parts.find((p) => p.type === t)?.value || '0';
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

export default async function AddPage({
  searchParams,
}: {
  searchParams: Promise<{ venue?: string }>;
}) {
  // Defense in depth — proxy.ts also protects /add, but Next 16 says
  // middleware is not a security boundary; the page checks itself.
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/sign-in?next=/add');
  }

  const params = await searchParams;
  const venueSlug = params?.venue || '';

  // ─── Resolve venue + its active live session (server-side) ────────────────
  let liveSession: any = null;

  if (venueSlug) {
    try {
      await connectToDatabase();
      const venueData: any = await Venue.findOne({ slug: venueSlug }).select('name').lean();

      if (venueData?.name) {
        const siteDoc: any = await SiteContent.findOne({ key: 'superHero' }).lean();
        const sessions: any[] = Array.isArray(siteDoc?.data) ? siteDoc.data : [];
        const now = Date.now();

        for (const s of sessions) {
          if (s.venueName !== venueData.name) continue;

          const dates: any[] = Array.isArray(s.dates) ? s.dates : [];
          for (const d of dates) {
            const startMs = zonedTimeToUtc(d.date, d.startTime, s.timezone);
            const endMs = zonedTimeToUtc(d.date, d.endTime, s.timezone);
            if (Number.isNaN(startMs) || Number.isNaN(endMs)) continue;

            const claimStart = startMs - 60 * 60 * 1000;
            const claimEnd = endMs + 60 * 60 * 1000;

            if (now >= claimStart && now <= claimEnd) {
              liveSession = {
                id: s.id,
                eventName: s.eventName,
                venueName: s.venueName,
                venueSlug,
                timezone: s.timezone,
                eventDate: d.date,
                startTime: d.startTime,
                endTime: d.endTime,
                details: d.details || '',
                latitude: s.latitude,
                longitude: s.longitude,
                radiusMeters: s.radiusMeters || 500,
              };
              break;
            }
          }
          if (liveSession) break;
        }
      }
    } catch (err) {
      console.error('[ADD PAGE] live session lookup failed:', err);
    }
  }

  const formattedLiveSession = liveSession ? JSON.parse(JSON.stringify(liveSession)) : null;

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />
      <div className="max-w-2xl mx-auto px-4 pt-10">
        <h1 className="text-2xl font-bold text-white mb-6">Post Your Experience</h1>
        <Suspense fallback={<div className="text-center text-gray-500 py-10">Loading form...</div>}>
          <UploadForm liveSession={formattedLiveSession} />
        </Suspense>
      </div>
    </main>
  );
}