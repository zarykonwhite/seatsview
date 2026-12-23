import { redirect } from 'next/navigation';
import AdminShell from '@/components/admin/AdminShell';
import { requireModerator } from '@/lib/admin';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await requireModerator();
  if (!ctx) redirect('/');

  return (
    <AdminShell
      username={ctx.profile.username}
      role={ctx.profile.role}
      email={ctx.user.email || ''}
    >
      {children}
    </AdminShell>
  );
}