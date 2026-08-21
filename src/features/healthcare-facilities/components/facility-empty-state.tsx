import {
  Building2,
} from 'lucide-react';

type Props = {
  onCreate?: () => void;
};

export function FacilityEmptyState({
  onCreate,
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">

      <div className="flex min-h-[420px] flex-col items-center justify-center px-6 text-center">

        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">

          <Building2
            size={30}
          />

        </div>

        <h3 className="mt-5 text-lg font-bold text-slate-900">
          No healthcare facilities found
        </h3>

        <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
          There are no healthcare facilities matching your current filters.
        </p>

        {onCreate && (
          <button
            type="button"
            onClick={onCreate}
            className="mt-5 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Add Healthcare Facility
          </button>
        )}

      </div>

    </div>
  );
}