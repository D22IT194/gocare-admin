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

export function FacilityDoctorActions({
  onAdd,
  onRefresh,
  loading = false,
}: Props) {
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
      >
        <RefreshCw
          size={16}
          className={
            loading
              ? 'animate-spin'
              : ''
          }
        />

        Refresh
      </button>

      <button
        type="button"
        onClick={onAdd}
        className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
      >
        <Plus size={16} />

        Assign Doctor
      </button>
    </div>
  );
}