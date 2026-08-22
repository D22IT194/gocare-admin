"use client";

import {
  Search,
  X,
} from "lucide-react";

import type {
  MedicineCategory,
} from "../types/medicine-category";

type MedicineFiltersProps = {
  search: string;
  categoryId: string;
  active: string;
  featured: boolean;

  categories: MedicineCategory[];

  onSearchChange: (
    value: string,
  ) => void;

  onCategoryChange: (
    value: string,
  ) => void;

  onActiveChange: (
    value: string,
  ) => void;

  onFeaturedChange: (
    value: boolean,
  ) => void;

  onClear: () => void;
};

export function MedicineFilters({
  search,
  categoryId,
  active,
  featured,
  categories,
  onSearchChange,
  onCategoryChange,
  onActiveChange,
  onFeaturedChange,
  onClear,
}: MedicineFiltersProps) {
  const hasFilters =
    search.trim() ||
    categoryId ||
    active ||
    featured;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">

      <div className="grid gap-3 lg:grid-cols-[1fr_220px_180px_auto_auto]">

        {/* SEARCH */}

        <div className="relative">

          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(event) =>
              onSearchChange(
                event.target.value,
              )
            }
            placeholder="Search medicines..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

        </div>

        {/* CATEGORY */}

        <select
          value={categoryId}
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

          {categories.map(
            (category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
              </option>
            ),
          )}

        </select>

        {/* STATUS */}

        <select
          value={active}
          onChange={(event) =>
            onActiveChange(
              event.target.value,
            )
          }
          className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">All statuses</option>
          <option value="published">Published (Live)</option>
          <option value="scheduled">Scheduled (Future)</option>
          <option value="draft">Draft (Unpublished)</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        {/* FEATURED */}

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

        {/* CLEAR */}

        <button
          type="button"
          onClick={onClear}
          disabled={!hasFilters}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X size={16} />
          Clear
        </button>

      </div>

    </div>
  );
}