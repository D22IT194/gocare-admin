import {
  Stethoscope,
} from 'lucide-react';

type Props = {
  hasFilters?: boolean;

  onClear?: () => void;
};

export function DoctorEmptyState({
  hasFilters = false,
  onClear,
}: Props) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">

      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-500">
        <Stethoscope
          size={28}
        />
      </div>

      <h3 className="mt-4 text-base font-bold text-slate-900">
        {hasFilters
          ? 'No doctors found'
          : 'No doctors available'}
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
        {hasFilters
          ? 'Try changing your search or filters to find doctors.'
          : 'Add your first doctor to start managing healthcare professionals.'}
      </p>

      {hasFilters &&
        onClear && (
          <button
            type="button"
            onClick={onClear}
            className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
          >
            Clear Filters
          </button>
        )}

    </div>
  );
}