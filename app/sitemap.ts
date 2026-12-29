import type { MetadataRoute } from 'next';
import connectToDatabase from '@/lib/mongodb';
import Venue from '@/models/Venue';
import Review from '@/models/Review';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://seatsview.com';

  // Static pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: baseUrl, lastModified: new Date(), changeFrequency: 'daily', priority: 1 },
    { url: `${baseUrl}/about`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/faq`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/partner`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.5 },
    { url: `${baseUrl}/contact`, lastModified: new Date(), changeFrequency: 'monthly', priority: 0.4 },
    { url: `${baseUrl}/terms`, lastModified: new Date(), changeFrequency: 'yearly', priority: 0.3 },
  ];

  try {
    await connectToDatabase();

    // Venue pages
    const venues = await Venue.find({}).select('slug createdAt updatedAt').lean();
    const venuePages: MetadataRoute.Sitemap = venues.map((v: any) => ({
      url: `${baseUrl}/venue/${v.slug}`,
      lastModified: v.updatedAt || v.createdAt || new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    }));

    // Block pages (unique venue + section combinations from approved reviews)
    const blocks = await Review.aggregate([
      { $match: { moderationStatus: 'approved', deletedAt: null } },
      {
        $group: {
          _id: { venueId: '$venueId', section: '$section' },
          lastModified: { $max: '$updatedAt' },
        },
      },
    ]);

    const venueSlugByName: Record<string, string> = {};
    venues.forEach((v: any) => {
      venueSlugByName[v.name] = v.slug;
    });

    const blockPages: MetadataRoute.Sitemap = blocks
      .filter((b: any) => venueSlugByName[b._id.venueId])
      .map((b: any) => ({
        url: `${baseUrl}/venue/${venueSlugByName[b._id.venueId]}/block/${encodeURIComponent(b._id.section)}`,
        lastModified: b.lastModified || new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      }));

    // Row pages
    const rows = await Review.aggregate([
      { $match: { moderationStatus: 'approved', deletedAt: null } },
      {
        $group: {
          _id: { venueId: '$venueId', section: '$section', row: '$row' },
          lastModified: { $max: '$updatedAt' },
        },
      },
    ]);

    const rowPages: MetadataRoute.Sitemap = rows
      .filter((r: any) => venueSlugByName[r._id.venueId])
      .map((r: any) => ({
        url: `${baseUrl}/venue/${venueSlugByName[r._id.venueId]}/block/${encodeURIComponent(r._id.section)}/row/${encodeURIComponent(r._id.row)}`,
        lastModified: r.lastModified || new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.6,
      }));

    // Seat pages
    const seats = await Review.aggregate([
      { $match: { moderationStatus: 'approved', deletedAt: null } },
      {
        $group: {
          _id: { venueId: '$venueId', section: '$section', row: '$row', seat: '$seat' },
          lastModified: { $max: '$updatedAt' },
        },
      },
    ]);

    const seatPages: MetadataRoute.Sitemap = seats
      .filter((s: any) => venueSlugByName[s._id.venueId])
      .map((s: any) => ({
        url: `${baseUrl}/venue/${venueSlugByName[s._id.venueId]}/block/${encodeURIComponent(s._id.section)}/row/${encodeURIComponent(s._id.row)}/seat/${encodeURIComponent(s._id.seat)}`,
        lastModified: s.lastModified || new Date(),
        changeFrequency: 'weekly' as const,
        priority: 0.8,
      }));

    return [...staticPages, ...venuePages, ...blockPages, ...rowPages, ...seatPages];
  } catch (error) {
    console.error('[sitemap] error:', error);
    return staticPages;
  }
}