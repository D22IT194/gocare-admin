'use client';

import {
  Filter,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';

import type {
  DoctorSpeciality,
} from '../types/speciality';

type Props = {
  search: string;

  specialityId: string;

  active:
    | boolean
    | string
    | undefined;

  verified:
    | boolean
    | undefined;

  featured: boolean;

  sponsored: boolean;

  specialities?: DoctorSpeciality[];

  onSearchChange: (
    value: string,
  ) => void;

  onSpecialityChange: (
    value: string,
  ) => void;

  onActiveChange: (
    value:
      | boolean
      | string
      | undefined,
  ) => void;

  onVerifiedChange: (
    value:
      | boolean
      | undefined,
  ) => void;

  onFeaturedChange: (
    value: boolean,
  ) => void;

  onSponsoredChange: (
    value: boolean,
  ) => void;

  onRefresh: () => void;

  loading: boolean;
};

export function DoctorFilters({
  search,
  specialityId,
  active,
  verified,
  featured,
  sponsored,
  specialities = [],
  onSearchChange,
  onSpecialityChange,
  onActiveChange,
  onVerifiedChange,
  onFeaturedChange,
  onSponsoredChange,
  onRefresh,
  loading,
}: Props) {
  const hasFilters =
    search.trim().length > 0 ||
    specialityId.length > 0 ||
    active !== undefined ||
    verified !== undefined ||
    featured ||
    sponsored;

  const clearFilters = () => {
    onSearchChange('');

    onSpecialityChange('');

    onActiveChange(undefined);

    onVerifiedChange(undefined);

    onFeaturedChange(false);

    onSponsoredChange(false);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

      <div className="grid gap-3 xl:grid-cols-6">

        {/* ================================================== */}
        {/* SEARCH */}
        {/* ================================================== */}

        <div className="relative xl:col-span-2">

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
            placeholder="Search doctors..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

        </div>

        {/* ================================================== */}
        {/* SPECIALITY */}
        {/* ================================================== */}

        <select
          value={specialityId}
          onChange={(event) =>
            onSpecialityChange(
              event.target.value,
            )
          }
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">
            All specialities
          </option>

          {specialities.map(
            (speciality) => (
              <option
                key={speciality.id}
                value={speciality.id}
              >
                {speciality.name}
              </option>
            ),
          )}
        </select>

        {/* ================================================== */}
        {/* STATUS */}
        {/* ================================================== */}

        <select
          value={
            active === undefined
              ? ''
              : String(active)
          }
          onChange={(event) => {
            const value =
              event.target.value;

            if (value === '') {
              onActiveChange(undefined);
            } else if (value === 'true' || value === 'false') {
              onActiveChange(value === 'true');
            } else {
              onActiveChange(value);
            }
          }}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">All statuses</option>
          <option value="published">Published (Live)</option>
          <option value="scheduled">Scheduled (Future)</option>
          <option value="draft">Draft (Unpublished)</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        {/* ================================================== */}
        {/* VERIFICATION */}
        {/* ================================================== */}

        <select
          value={
            verified === undefined
              ? ''
              : String(verified)
          }
          onChange={(event) => {
            const value =
              event.target.value;

            onVerifiedChange(
              value === ''
                ? undefined
                : value === 'true',
            );
          }}
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">
            Verification
          </option>

          <option value="true">
            Verified
          </option>

          <option value="false">
            Unverified
          </option>
        </select>

        {/* ================================================== */}
        {/* FEATURED */}
        {/* ================================================== */}

        <label className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={featured}
            onChange={(event) =>
              onFeaturedChange(
                event.target.checked,
              )
            }
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />

          Featured
        </label>

      </div>

      {/* ==================================================== */}
      {/* SECOND ROW */}
      {/* ==================================================== */}

      <div className="mt-3 flex flex-wrap items-center gap-3">

        <label className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={sponsored}
            onChange={(event) =>
              onSponsoredChange(
                event.target.checked,
              )
            }
            className="h-4 w-4 rounded border-slate-300 text-orange-600"
          />

          Sponsored
        </label>

        {/* CLEAR */}

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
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
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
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

      {/* ==================================================== */}
      {/* HELP */}
      {/* ==================================================== */}

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
        <Filter size={13} />

        Search and filter doctors by speciality, status, or verification.
        Check Featured or Sponsored only when you want that subset.
      </div>

    </div>
  );
}