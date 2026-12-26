import Header from '@/components/ui/Header';
import UploadForm from '@/components/forms/UploadForm';
import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function AddPage() {
  // Defense in depth — proxy.ts also protects /add, but Next 16 says
  // middleware is not a security boundary; the page checks itself.
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    redirect('/sign-in?next=/add');
  }

  return (
    <main className="min-h-screen bg-[#0f0f0f] pb-24">
      <Header />
      <div className="max-w-2xl mx-auto px-4 pt-10">
        <h1 className="text-2xl font-bold text-white mb-6">Post Your Experience</h1>
        <Suspense fallback={<div className="text-center text-gray-500 py-10">Loading form...</div>}>
          <UploadForm />
        </Suspense>
      </div>
    </main>
  );
}