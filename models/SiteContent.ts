import mongoose from 'mongoose';

// ─── Typed data shapes ───────────────────────────────────────────────────────

export interface SuperHeroBanner {
  id: string;
  eventName: string;
  venueName: string;               // matches Venue.name — auto-fetches capacity + rating
  mediaUrl: string;                // main media (image or video)
  heading?: string;                // optional overlay heading
  subtitle?: string;               // optional overlay subtitle
  dates?: string;                  // optional event dates, e.g. "May 15 – May 17, 2026"
  buttonLabel?: string;            // optional CTA button on the media (e.g. "GET TICKETS")
  buttonLink?: string;             // optional CTA link
  highlights: string[];            // 4 highlight image URLs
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