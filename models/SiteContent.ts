import mongoose from 'mongoose';

// ─── Typed data shapes ───────────────────────────────────────────────────────

/**
 * One date entry inside a Live Event Session.
 * Admin enters the venue's local timezone on the session — these times are in that timezone.
 */
export interface LiveEventDate {
  date: string;          // YYYY-MM-DD (in the session's timezone)
  startTime: string;     // HH:mm (24h, in the session's timezone)
  endTime: string;       // HH:mm (24h, in the session's timezone)
  details: string;       // per-date description shown in the Details panel
}

/**
 * Live Event Session — replaces the old static Super Hero banner.
 * One banner = one live event. Earns Live Wraps for GPS-verified reviews
 * within the claim window (1hr before start → 1hr after end).
 */
export interface SuperHeroBanner {
  id: string;
  eventName: string;
  venueName: string;               // matches Venue.name — auto-fetches capacity + rating
  mediaUrl: string;                // main media (image or video)

  heading?: string;                // optional overlay heading
  subtitle?: string;               // optional overlay subtitle
  buttonLabel?: string;            // optional CTA button on the media (e.g. "REVIEW NOW")
  buttonLink?: string;             // optional CTA link

  highlights: string[];            // 4 highlight image URLs

  // ─── Live Event Session fields ───────────────────────────────────────────
  dates: LiveEventDate[];          // event dates — each with its own start/end time + details
  timezone: string;                // IANA timezone, e.g. "Australia/Sydney" (venue local time)
  latitude: number;                // venue GPS latitude
  longitude: number;               // venue GPS longitude
  radiusMeters: number;            // GPS tolerance — default 500
}

export interface HeroBanner {
  id: string;
  title: string;                   // white heading
  description: string;             // green subtitle
  image: string;                   // background image
  buttonLabel: string;             // e.g. "JOIN NOW"
  buttonLink: string;              // e.g. "/venue/..."
  enabled: boolean;                // toggle on/off
  type: 'hero';
}

export interface AdWidget {
  title: string;                   // white heading
  description: string;             // green subtitle
  image: string;                   // background image
  buttonLabel: string;             // e.g. "CLAIM BONUS"
  buttonLink: string;
  enabled: boolean;
}

// ─── Schema ──────────────────────────────────────────────────────────────────
// One document per `key` — 'superHero' | 'hero' | 'ad'.
// `data` is a flexible Mixed field typed by the interfaces above.

const SiteContentSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      enum: ['superHero', 'hero', 'ad'],
      index: true,
    },
    data: { type: mongoose.Schema.Types.Mixed, required: true },
    updatedBy: { type: String, default: null },
  },
  { timestamps: true }
);

const SiteContent =
  mongoose.models.SiteContent || mongoose.model('SiteContent', SiteContentSchema);

export default SiteContent;