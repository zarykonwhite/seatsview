import connectToDatabase from '@/lib/mongodb';
import Profile from '@/models/Profile';

export const USERNAME_MIN = 3;
export const USERNAME_MAX = 20;
export const USERNAME_REGEX = /^[a-zA-Z0-9_]+$/;

/**
 * Validates a username. Returns null if valid, or an error message string.
 */
export function validateUsername(username: string): string | null {
  if (!username || typeof username !== 'string') return 'Username is required.';
  const trimmed = username.trim();
  if (trimmed.length < USERNAME_MIN) return `Username must be at least ${USERNAME_MIN} characters.`;
  if (trimmed.length > USERNAME_MAX) return `Username must be at most ${USERNAME_MAX} characters.`;
  if (!USERNAME_REGEX.test(trimmed)) return 'Username can only contain letters, numbers, and underscores.';
  return null;
}

/**
 * Derives a fallback username from the Supabase user object
 * (used only if the user hasn't set one yet).
 */
function fallbackUsername(user: any): string {
  const raw =
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    user?.email?.split('@')[0] ||
    'Anonymous';
  const cleaned = String(raw).replace(/[^a-zA-Z0-9_]/g, '_').slice(0, USERNAME_MAX);
  return cleaned.length >= USERNAME_MIN ? cleaned : `user_${cleaned}`.slice(0, USERNAME_MAX);
}

/**
 * Returns the user's profile, creating one if it doesn't exist.
 * Uses upsert to avoid race conditions.
 */
export async function getOrCreateProfile(user: any) {
  await connectToDatabase();

  const existing = await Profile.findOne({ userId: user.id }).lean();
  if (existing) return existing;

  // Build a unique fallback username
  let base = fallbackUsername(user);
  let candidate = base;
  let suffix = 1;

  while (true) {
    const clash = await Profile.findOne({ usernameLower: candidate.toLowerCase() }).lean();
    if (!clash) break;
    suffix++;
    candidate = `${base}_${suffix}`.slice(0, USERNAME_MAX);
  }

  try {
    const created = await Profile.create({
      userId: user.id,
      username: candidate,
      usernameLower: candidate.toLowerCase(),
    });
    return created.toObject();
  } catch (err: any) {
    // Race: another request created the profile at the same time → fetch it
    if (err?.code === 11000) {
      const raced = await Profile.findOne({ userId: user.id }).lean();
      if (raced) return raced;
    }
    throw err;
  }
}

/**
 * Returns the display username for a user id (creating the profile if needed).
 * Use this when writing reviews/comments.
 */
export async function getUsernameForUser(user: any): Promise<string> {
  const profile = await getOrCreateProfile(user);
  return profile.username;
}