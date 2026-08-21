import {
  Star,
  BadgeCheck,
} from 'lucide-react';

type Props = {
  featured: boolean;
  sponsored: boolean;
};

export function BlogStatusBadge({
  featured,
  sponsored,
}: Props) {
  return (
    <div className="flex flex-wrap gap-2">
      {featured && (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
          <Star size={12} />
          Featured
        </span>
      )}

      {sponsored && (
        <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-1 text-xs font-medium text-purple-700">
          <BadgeCheck size={12} />
          Sponsored
        </span>
      )}

      {!featured && !sponsored && (
        <span className="text-xs text-slate-400">
          —
        </span>
      )}
    </div>
  );
}