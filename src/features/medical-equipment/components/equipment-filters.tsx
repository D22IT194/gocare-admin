'use client';

import {
  Filter,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';

import type {
  EquipmentCategory,
} from '../types/equipment-category';

type Props = {
  search: string;

  category: string;

  active: boolean | string | undefined;

  featured: boolean;

  sponsored: boolean;

  categories?: EquipmentCategory[];

  onSearchChange: (
    value: string,
  ) => void;

  onCategoryChange: (
    value: string,
  ) => void;

  onActiveChange: (
    value: boolean | string | undefined,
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

export function EquipmentFilters({
  search,
  category,
  active,
  featured,
  sponsored,

  categories = [],

  onSearchChange,
  onCategoryChange,
  onActiveChange,
  onFeaturedChange,
  onSponsoredChange,

  onRefresh,
  loading,
}: Props) {
  // ============================================================
  // SAFE CONTROLLED VALUES
  // ============================================================

  const safeSearch =
    typeof search === 'string'
      ? search
      : '';

  const safeCategory =
    typeof category === 'string'
      ? category
      : '';

  const safeActive =
    active === true
      ? true
      : active === false
        ? false
        : undefined;

  const safeFeatured =
    featured === true;

  const safeSponsored =
    sponsored === true;

  const safeCategories =
    Array.isArray(categories)
      ? categories
      : [];

  // ============================================================
  // HAS FILTERS
  // ============================================================

  const hasFilters =
    safeSearch.length > 0 ||
    safeCategory.length > 0 ||
    safeActive !== undefined ||
    safeFeatured ||
    safeSponsored;

  // ============================================================
  // CLEAR FILTERS
  // ============================================================

  const clearFilters = () => {
    onSearchChange('');

    onCategoryChange('');

    onActiveChange(undefined);

    onFeaturedChange(false);

    onSponsoredChange(false);
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">

        {/* ================================================== */}
        {/* SEARCH */}
        {/* ================================================== */}

        <div className="relative flex-1">

          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="text"
            value={safeSearch}
            onChange={(event) =>
              onSearchChange(
                event.target.value,
              )
            }
            placeholder="Search medical equipment..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

        </div>

        {/* ================================================== */}
        {/* CATEGORY */}
        {/* ================================================== */}

        <select
          value={safeCategory}
          onChange={(event) =>
            onCategoryChange(
              event.target.value,
            )
          }
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >

          <option value="">
            All categories
          </option>

          {safeCategories.map(
            (item) => (
              <option
                key={item.id}
                value={item.name}
              >
                {item.name}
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
        {/* FEATURED */}
        {/* ================================================== */}

        <label className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-700">

          <input
            type="checkbox"
            checked={safeFeatured}
            onChange={(event) =>
              onFeaturedChange(
                event.target.checked,
              )
            }
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />

          Featured

        </label>

        {/* ================================================== */}
        {/* SPONSORED */}
        {/* ================================================== */}

        <label className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-700">

          <input
            type="checkbox"
            checked={safeSponsored}
            onChange={(event) =>
              onSponsoredChange(
                event.target.checked,
              )
            }
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />

          Sponsored

        </label>

        {/* ================================================== */}
        {/* CLEAR */}
        {/* ================================================== */}

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >

            <X size={16} />

            Clear

          </button>
        )}

        {/* ================================================== */}
        {/* REFRESH */}
        {/* ================================================== */}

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

      {/* ================================================== */}
      {/* HELP TEXT */}
      {/* ================================================== */}

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">

        <Filter size={13} />

        Filter equipment by search,
        category, status, featured or
        sponsored.

      </div>

    </div>
  );
}