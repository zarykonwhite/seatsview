import Header from '@/components/ui/Header';
import UploadForm from '@/components/forms/UploadForm';
import { Suspense } from 'react';

export default function AddPage() {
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