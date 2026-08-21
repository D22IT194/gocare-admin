'use client';

import {
  Filter,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';

type Props = {
  search: string;

  active:
    | boolean
    | undefined;

  onSearchChange: (
    value: string,
  ) => void;

  onActiveChange: (
    value:
      | boolean
      | undefined,
  ) => void;

  onRefresh: () => void;

  loading: boolean;
};

export function EquipmentCategoryFilters({
  search,
  active,
  onSearchChange,
  onActiveChange,
  onRefresh,
  loading,
}: Props) {
  const hasFilters =
    search.length > 0 ||
    active !== undefined;

  const clearFilters = () => {
    onSearchChange('');
    onActiveChange(undefined);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        {/* SEARCH */}

        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(event) =>
              onSearchChange(
                event.target.value,
              )
            }
            placeholder="Search equipment categories..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* STATUS */}

        <select
          value={
            active === undefined
              ? ''
              : active
                ? 'active'
                : 'inactive'
          }
          onChange={(event) => {
            const value =
              event.target.value;

            if (value === 'active') {
              onActiveChange(true);
            } else if (
              value === 'inactive'
            ) {
              onActiveChange(false);
            } else {
              onActiveChange(
                undefined,
              );
            }
          }}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">
            All status
          </option>

          <option value="active">
            Active
          </option>

          <option value="inactive">
            Inactive
          </option>
        </select>

        {/* CLEAR */}

        {hasFilters && (
          <button
            type="button"
            onClick={
              clearFilters
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <X size={16} />

            Clear
          </button>
        )}

        {/* REFRESH */}

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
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
      </div>

      {/* DESCRIPTION */}

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
        <Filter size={13} />

        Filter medical equipment
        categories by name, slug or
        description.
      </div>
    </div>
  );
}