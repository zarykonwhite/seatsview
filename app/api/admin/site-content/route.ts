import { NextResponse } from 'next/server';
import connectToDatabase from '@/lib/mongodb';
import SiteContent from '@/models/SiteContent';
import { requireModerator } from '@/lib/admin';
import {
  type SuperHeroBanner,
  type HeroBanner,
  type AdWidget,
} from '@/models/SiteContent';

export const dynamic = 'force-dynamic';

const VALID_KEYS = ['superHero', 'hero', 'ad'] as const;
type ContentKey = (typeof VALID_KEYS)[number];

// ─── Validation helpers ──────────────────────────────────────────────────────

function isString(v: unknown): v is string {
  return typeof v === 'string';
}
function isNonEmptyString(v: unknown): v is string {
  return typeof v === 'string' && v.trim().length > 0;
}

function validateSuperHeroBanners(data: any): string | null {
  if (!Array.isArray(data)) return 'superHero data must be an array';
  for (const b of data) {
    if (!isNonEmptyString(b?.id)) return 'Each superHero banner needs an id';
    if (!isNonEmptyString(b?.eventName)) return 'Each superHero banner needs an eventName';
    if (!isNonEmptyString(b?.venueName)) return 'Each superHero banner needs a venueName';
    if (!isNonEmptyString(b?.mediaUrl)) return 'Each superHero banner needs a mediaUrl';
    if (!Array.isArray(b?.highlights)) return 'highlights must be an array';
    if (b.highlights.length > 4) return 'Maximum 4 highlight images per banner';
    if (b.heading !== undefined && !isString(b.heading)) return 'heading must be a string';
    if (b.subtitle !== undefined && !isString(b.subtitle)) return 'subtitle must be a string';
    if (b.dates !== undefined && !isString(b.dates)) return 'dates must be a string';
    if (b.buttonLabel !== undefined && !isString(b.buttonLabel)) return 'buttonLabel must be a string';
    if (b.buttonLink !== undefined && !isString(b.buttonLink)) return 'buttonLink must be a string';
    // If a button label is given, require a link too (so the button actually works)
    if (isNonEmptyString(b.buttonLabel) && !isNonEmptyString(b.buttonLink)) {
      return 'buttonLink is required when buttonLabel is set';
    }
  }
  return null;
}

function validateHeroBanners(data: any): string | null {
  if (!Array.isArray(data)) return 'hero data must be an array';
  if (data.length > 2) return 'Maximum 2 hero banners allowed';
  for (const b of data) {
    if (!isNonEmptyString(b?.id)) return 'Each hero banner needs an id';
    if (!isString(b?.title)) return 'title must be a string';
    if (!isString(b?.description)) return 'description must be a string';
    if (!isString(b?.image)) return 'image must be a string';
    if (!isString(b?.buttonLabel)) return 'buttonLabel must be a string';
    if (!isString(b?.buttonLink)) return 'buttonLink must be a string';
    if (typeof b?.enabled !== 'boolean') return 'enabled must be a boolean';
    if (b.type !== 'hero') return 'type must be "hero"';
  }
  return null;
}

function validateAdWidget(data: any): string | null {
  if (typeof data !== 'object' || data === null) return 'ad data must be an object';
  if (!isString(data?.title)) return 'title must be a string';
  if (!isString(data?.description)) return 'description must be a string';
  if (!isString(data?.image)) return 'image must be a string';
  if (!isString(data?.buttonLabel)) return 'buttonLabel must be a string';
  if (!isString(data?.buttonLink)) return 'buttonLink must be a string';
  if (typeof data?.enabled !== 'boolean') return 'enabled must be a boolean';
  return null;
}

function validateForKey(key: ContentKey, data: any): string | null {
  if (key === 'superHero') return validateSuperHeroBanners(data);
  if (key === 'hero') return validateHeroBanners(data);
  if (key === 'ad') return validateAdWidget(data);
  return 'Invalid key';
}

// ─── GET — all sections (admin only) ─────────────────────────────────────────

export async function GET() {
  try {
    const ctx = await requireModerator();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    await connectToDatabase();
    const docs = await SiteContent.find({ key: { $in: VALID_KEYS } }).lean();

    const byKey: Record<string, any> = {};
    for (const d of docs as any[]) {
      byKey[d.key] = d.data;
    }

    return NextResponse.json({
      success: true,
      data: {
        superHero: byKey.superHero ?? [],
        hero: byKey.hero ?? [],
        ad: byKey.ad ?? null,
      },
    });
  } catch (error: any) {
    console.error('[SITE CONTENT GET ERROR]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

// ─── PATCH — update one section (admin only) ─────────────────────────────────

export async function PATCH(request: Request) {
  try {
    const ctx = await requireModerator();
    if (!ctx) {
      return NextResponse.json({ success: false, error: 'Forbidden' }, { status: 403 });
    }

    await connectToDatabase();
    const body = await request.json();

    const key = body?.key as ContentKey;
    if (!key || !VALID_KEYS.includes(key)) {
      return NextResponse.json(
        { success: false, error: 'key must be one of: superHero, hero, ad' },
        { status: 400 }
      );
    }

    if (body?.data === undefined) {
      return NextResponse.json({ success: false, error: 'data is required' }, { status: 400 });
    }

    const validationError = validateForKey(key, body.data);
    if (validationError) {
      return NextResponse.json({ success: false, error: validationError }, { status: 400 });
    }

    const updated = await SiteContent.findOneAndUpdate(
      { key },
      {
        $set: {
          data: body.data,
          updatedBy: ctx.user.id,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    ).lean();

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    console.error('[SITE CONTENT PATCH ERROR]:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}