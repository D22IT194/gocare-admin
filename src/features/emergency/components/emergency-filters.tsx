"use client";

import {
  Search,
  X,
} from "lucide-react";

import type {
  EmergencyCategory,
} from "../types/emergency";

type Props = {
  search: string;

  categoryId: string;

  active: string;

  featured: string;

  available24x7: string;

  categories: EmergencyCategory[];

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
    value: string,
  ) => void;

  onAvailable24x7Change: (
    value: string,
  ) => void;

  onClear: () => void;
};

export function EmergencyFilters({
  search,
  categoryId,
  active,
  featured,
  available24x7,
  categories,
  onSearchChange,
  onCategoryChange,
  onActiveChange,
  onFeaturedChange,
  onAvailable24x7Change,
  onClear,
}: Props) {
  const hasFilters =
    search ||
    categoryId ||
    active ||
    featured ||
    available24x7;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 lg:grid-cols-5">
        {/* SEARCH */}

        <div className="relative lg:col-span-2">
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
            placeholder="Search emergency contacts..."
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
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
          className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          <option value="">
            All categories
          </option>

          {categories.map(
            (category) => (
              <option
                key={
                  category.id
                }
                value={
                  category.id
                }
              >
                {category.icon}{" "}
                {category.name}
              </option>
            ),
          )}
        </select>

        {/* ACTIVE / STATUS */}

        <select
          value={active}
          onChange={(event) =>
            onActiveChange(
              event.target.value,
            )
          }
          className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          <option value="">All statuses</option>
          <option value="published">Published (Live)</option>
          <option value="scheduled">Scheduled (Future)</option>
          <option value="draft">Draft (Unpublished)</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        {/* FEATURED */}

        <select
          value={featured}
          onChange={(event) =>
            onFeaturedChange(
              event.target.value,
            )
          }
          className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          <option value="">
            All featured
          </option>

          <option value="true">
            Featured
          </option>

          <option value="false">
            Not featured
          </option>
        </select>
      </div>

      {/* SECOND ROW */}

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <select
          value={available24x7}
          onChange={(event) =>
            onAvailable24x7Change(
              event.target.value,
            )
          }
          className="rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          <option value="">
            All availability
          </option>

          <option value="true">
            24×7 available
          </option>

          <option value="false">
            Limited availability
          </option>
        </select>

        {hasFilters ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <X size={15} />

            Clear filters
          </button>
        ) : null}
      </div>
    </div>
  );
}