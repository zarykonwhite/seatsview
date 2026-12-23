import { createClient } from '@/lib/supabase/server';
import connectToDatabase from '@/lib/mongodb';
import Profile from '@/models/Profile';

export type Role = 'user' | 'moderator' | 'admin';

export interface AdminContext {
  user: { id: string; email?: string };
  profile: { userId: string; username: string; role: Role };
}

/**
 * Returns the authenticated user + their profile if they have at least
 * the required role. Returns null if not logged in or role is too low.
 *
 * Usage in a route handler:
 *   const ctx = await requireRole('admin');
 *   if (!ctx) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
 */
export async function requireRole(minRole: Role): Promise<AdminContext | null> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) return null;

  await connectToDatabase();
  const profile = await Profile.findOne({ userId: user.id }).lean();
  if (!profile) return null;

  const profileRole = (profile as any).role as Role || 'user';
  if (!hasAtLeastRole(profileRole, minRole)) return null;

  return {
    user: { id: user.id, email: user.email ?? undefined },
    profile: {
      userId: (profile as any).userId,
      username: (profile as any).username,
      role: profileRole,
    },
  };
}

/** Convenience wrappers */
export async function requireAdmin(): Promise<AdminContext | null> {
  return requireRole('admin');
}

export async function requireModerator(): Promise<AdminContext | null> {
  return requireRole('moderator');
}

/** True if `role` is at least as privileged as `minRole`. */
export function hasAtLeastRole(role: Role, minRole: Role): boolean {
  const order: Record<Role, number> = { user: 0, moderator: 1, admin: 2 };
  return order[role] >= order[minRole];
}