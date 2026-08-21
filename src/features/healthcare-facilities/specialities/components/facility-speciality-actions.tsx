'use client';

import {
  Plus,
  RefreshCw,
} from 'lucide-react';

type Props = {
  onAdd: () => void;

  onRefresh: () => void;

  loading?: boolean;
};

export function FacilitySpecialityActions({
  onAdd,
  onRefresh,
  loading = false,
}: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RefreshCw
          className={`h-4 w-4 ${
            loading
              ? 'animate-spin'
              : ''
          }`}
        />

        Refresh
      </button>

      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
      >
        <Plus className="h-4 w-4" />

        Add Speciality
      </button>
    </div>
  );
}