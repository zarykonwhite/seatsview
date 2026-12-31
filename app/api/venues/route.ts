import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import Review from '@/models/Review';
import { createClient } from '@/lib/supabase/server';
import { enforceRateLimit } from '@/lib/rate-limit';

const DEFAULT_VENUE_IMAGE =
  'https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=600&auto=format&fit=crop';

export async function GET() {
  try {
    await connectToDatabase();

    // 1. Fetch all venues
    const venues = await Venue.find({}).lean();

    // 2. Fetch all reviews to extract unique events per venue
    const reviews = await Review.find({}).select('venueId eventName').lean();

    // Group unique events by venueId (which stores the venue name)
    const eventsMap: { [key: string]: Set<string> } = {};
    reviews.forEach((r: any) => {
      if (r.venueId && r.eventName) {
        if (!eventsMap[r.venueId]) eventsMap[r.venueId] = new Set();
        eventsMap[r.venueId].add(r.eventName);
      }
    });

    // 3. Attach the unique events array to each venue
    const venuesWithEvents = venues.map((venue: any) => ({
      ...venue,
      events: Array.from(eventsMap[venue.name] || [])
    }));

    return NextResponse.json({ success: true, data: venuesWithEvents });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    // 1. Auth gate — only logged-in users can create venues
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ success: false, error: 'Not authenticated' }, { status: 401 });
    }

    // Rate limit — 3 venue submissions/day per user
    const limited = await enforceRateLimit('venueSubmit', user.id);
    if (limited) return limited;

    await connectToDatabase();
    const body = await request.json();

    if (!body.name || !body.location) {
      return NextResponse.json({ success: false, error: 'Venue name and location are required.' }, { status: 400 });
    }

    // Normalize capacity: accept number OR numeric string, reject NaN/negative
    const capacityInput =
      typeof body.capacity === 'number'
        ? body.capacity
        : typeof body.capacity === 'string'
        ? parseInt(body.capacity, 10)
        : 0;
    const capacity = isFinite(capacityInput) && capacityInput > 0 ? capacityInput : 0;

    // Return existing venue if the name already exists
    const existingVenue = await Venue.findOne({ name: body.name });
    if (existingVenue) {
      // If the existing venue has no capacity yet and the caller provided one,
      // fill it in. (Prevents the "capacity not saving" bug where an earlier
      // creation with capacity 0 blocks all future updates.)
      if (capacity > 0 && (!existingVenue.capacity || existingVenue.capacity === 0)) {
        existingVenue.capacity = capacity;
        await existingVenue.save();
      }
      return NextResponse.json({ success: true, data: existingVenue, message: 'Venue already exists.' });
    }

    const baseSlug = body.name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '') || 'venue';

    let slug = baseSlug;
    let counter = 1;
    while (await Venue.findOne({ slug })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    // #32 / #33 — take sportType + imageUrl from body, with safe defaults
    const sportType =
      typeof body.sportType === 'string' && body.sportType.trim()
        ? body.sportType.trim()
        : 'Other';

    const imageUrl =
      typeof body.imageUrl === 'string' && body.imageUrl.trim()
        ? body.imageUrl.trim()
        : DEFAULT_VENUE_IMAGE;

    try {
      const newVenue = await Venue.create({
        name: body.name,
        slug,
        location: body.location || 'Location TBD',
        capacity,
        sportType,
        imageUrl,
        views: 0,
        recentViews: 0,
        likes: 0,
        totalReviews: 0,
      });

      return NextResponse.json({ success: true, data: newVenue }, { status: 201 });
    } catch (createError: any) {
      // #30 — slug race
      if (createError?.code === 11000) {
        return NextResponse.json(
          { success: false, error: 'Venue slug conflict — please retry.' },
          { status: 409 }
        );
      }
      throw createError;
    }
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}