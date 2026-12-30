/**
 * Build the /add prefill URL from a venue-tree pathname.
 * Same logic for both CreatePostButton and the Menu's Add Review link.
 */
export function buildAddPrefillLink(pathname: string | null): string {
  if (!pathname) return '/add';

  const segments = pathname.split('/').filter(Boolean);
  let venueSlug = '';
  let block = '';
  let row = '';
  let seat = '';

  for (let i = 0; i < segments.length; i++) {
    if (segments[i] === 'venue' && segments[i + 1]) venueSlug = decodeURIComponent(segments[i + 1]);
    if (segments[i] === 'block' && segments[i + 1]) block = decodeURIComponent(segments[i + 1]);
    if (segments[i] === 'row' && segments[i + 1]) row = decodeURIComponent(segments[i + 1]);
    if (segments[i] === 'seat' && segments[i + 1]) seat = decodeURIComponent(segments[i + 1]);
  }

  const params = new URLSearchParams();
  if (venueSlug) params.set('venue', venueSlug);
  if (block) params.set('block', block);
  if (row) params.set('row', row);
  if (seat) params.set('seat', seat);

  const qs = params.toString();
  return qs ? `/add?${qs}` : '/add';
}