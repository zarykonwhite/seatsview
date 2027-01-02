import Header from '@/components/ui/Header';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import Review from '@/models/Review';
import SiteContent from '@/models/SiteContent';
import VenuePageContent from '@/components/venue/VenuePageContent';
import CreatePostButton from '@/components/ui/CreatePostButton';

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

export default async function VenuePage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const slug = resolvedParams.slug;

  await connectToDatabase();

  const venueData = await Venue.findOne({ slug }).lean();

  if (!venueData) {
    return (
      <main className="min-h-screen bg-[#0f0f0f] pb-24">
        <Header />
        <div className="max-w-4xl mx-auto px-4 pt-20 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Venue Not Found</h1>
          <p className="text-gray-400">We couldn't find a venue with that name.</p>
        </div>
      </main>
    );
  }

  // Public fetch — only approved, non-deleted reviews
  const reviewsData = await Review.find({
    venueId: venueData.name,
    moderationStatus: 'approved',
    deletedAt: null,
  }).lean();

  // ─── Live Event Session for this venue (if any) ───────────────────────────
  const siteDoc: any = await SiteContent.findOne({ key: 'superHero' }).lean();
  const sessions: any[] = Array.isArray(siteDoc?.data) ? siteDoc.data : [];
  const matchingSessions = sessions.filter((s: any) => s.venueName === venueData.name);

  // Evaluate each matching session — pick the one that's live/claimable,
  // else the next upcoming one.
  const now = Date.now();
  let liveSession: any = null;

  for (const s of matchingSessions) {
    const dates: any[] = Array.isArray(s.dates) ? s.dates : [];
    let liveNow = false;
    let claimable = false;
    let currentDate: any = null;

    for (const d of dates) {
      const startMs = zonedTimeToUtc(d.date, d.startTime, s.timezone);
      const endMs = zonedTimeToUtc(d.date, d.endTime, s.timezone);
      if (Number.isNaN(startMs) || Number.isNaN(endMs)) continue;
      if (now >= startMs && now <= endMs) liveNow = true;
      if (now >= startMs - 3600000 && now <= endMs + 3600000) {
        claimable = true;
        if (!currentDate) currentDate = d;
      }
    }

    const sortedDates = [...dates].sort((a: any, b: any) =>
      `${a.date}${a.startTime}`.localeCompare(`${b.date}${b.startTime}`)
    );

    const candidate = {
      id: s.id,
      eventName: s.eventName,
      venueName: s.venueName,
      venueSlug: slug,
      timezone: s.timezone,
      dates: sortedDates,
      liveNow,
      claimable,
      currentDate,
      latitude: s.latitude,
      longitude: s.longitude,
      radiusMeters: s.radiusMeters || 500,
    };

    // Prefer live/claimable; if none yet, keep the nearest upcoming
    if (candidate.liveNow || candidate.claimable) {
      liveSession = candidate;
      break;
    }
    if (!liveSession) {
      liveSession = candidate;
    }
  }

  const formattedVenue = JSON.parse(JSON.stringify(venueData));
  const formattedReviews = JSON.parse(JSON.stringify(reviewsData));
  const formattedLiveSession = liveSession ? JSON.parse(JSON.stringify(liveSession)) : null;

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />
      <VenuePageContent
        venue={formattedVenue}
        reviews={formattedReviews}
        liveSession={formattedLiveSession}
      />
      <CreatePostButton />
    </main>
  );
}