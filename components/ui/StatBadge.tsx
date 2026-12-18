import { Heart } from 'lucide-react';

export default function StatBadge({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-md border border-white/5">
      <Heart className="w-4 h-4 text-[#4ade80] fill-[#4ade80]" />
      <span className="text-gray-200 text-xs font-bold">{count || 0}</span>
    </div>
  );
}