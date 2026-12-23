import { NextResponse } from 'next/server';
import crypto from 'crypto';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import ViewEvent from '@/models/ViewEvent';
import { createClient } from '@/lib/supabase/server';

export const dynamic = 'force-dynamic';

/** Get client IP from proxy headers (Cloudflare / Vercel set x-forwarded-for). */
function getClientIp(request: Request): string {
  const xff = request.headers.get('x-forwarded-for');
  if (xff) return xff.split(',')[0].trim();
  return request.headers.get('x-real-ip') || 'unknown';
}

/** Hash IP + salt so we never store raw IPs (GDPR-friendly). */
function hashIp(ip: string): string {
  const salt = process.env.IP_HASH_SALT || 'seatsview-default-salt';
  return crypto.createHash('sha256').update(ip + salt).digest('hex');
}

/** Classify device from User-Agent (simple, no dependency). */
function getDeviceType(userAgent: string): 'mobile' | 'tablet' | 'desktop' | 'bot' | 'unknown' {
  if (!userAgent) return 'unknown';
  const ua = userAgent.toLowerCase();

  if (/bot|crawler|spider|crawling|slurp|bingpreview|facebookexternalhit/.test(ua)) return 'bot';
  if (/ipad|tablet|playbook|silk/.test(ua)) return 'tablet';
  if (/mobile|iphone|ipod|android.*mobile|windows phone|blackberry/.test(ua)) return 'mobile';
  if (/windows nt|macintosh|linux|x11|cros/.test(ua)) return 'desktop';
  return 'unknown';
}

/** Country code from Cloudflare's cf-ipcountry header (fallback: Vercel's x-vercel-ip-country). */
function getCountry(request: Request): string | null {
  const cf = request.headers.get('cf-ipcountry');
  if (cf && cf !== 'XX') return cf.toUpperCase();
  const vercel = request.headers.get('x-vercel-ip-country');
  if (vercel) return vercel.toUpperCase();
  return null;
}

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const resolvedParams = await params;
    const { slug } = resolvedParams;
    await connectToDatabase();

    // 1. Find the venue
    const venue = await Venue.findOne({ slug }).select('name').lean();
    if (!venue) {
      return NextResponse.json({ success: false, error: 'Venue not found' }, { status: 404 });
    }

    // 2. Optional body: { path } — the actual route the client visited
    let path: string | null = null;
    try {
      const body = await request.json();
      if (body && typeof body.path === 'string' && body.path.startsWith('/')) {
        path = body.path.slice(0, 500);
      }
    } catch {
      // No body / invalid JSON — fine, path stays null
    }

    // 3. Auth: userId if logged in (null for anonymous)
    let userId: string | null = null;
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();
      userId = user?.id ?? null;
    } catch {
      userId = null;
    }

    // 4. Record the visit (48h TTL handles cleanup)
    const ipHash = hashIp(getClientIp(request));
    const country = getCountry(request);
    const device = getDeviceType(request.headers.get('user-agent') || '');

    await ViewEvent.create({
      venueId: (venue as any).name,
      ipHash,
      path,
      country,
      device,
      userId,
    });

    // 5. Increment the all-time counter on every visit
    await Venue.findOneAndUpdate(
      { slug },
      { $inc: { views: 1 } }
    );

    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}