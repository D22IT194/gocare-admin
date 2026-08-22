'use client';

import {
  RotateCcw,
  Search,
  SlidersHorizontal,
} from 'lucide-react';

import type {
  FacilityType,
} from '../types/facility-type';

// ============================================================
// PROPS
// ============================================================

type Props = {
  search: string;

  type: string;

  types?: FacilityType[];

  active: string;

  verified: string;

  featured: string;

  sponsored: string;

  emergency: string;

  onSearchChange: (
    value: string,
  ) => void;

  onTypeChange: (
    value: string,
  ) => void;

  onActiveChange: (
    value: string,
  ) => void;

  onVerifiedChange: (
    value: string,
  ) => void;

  onFeaturedChange: (
    value: string,
  ) => void;

  onSponsoredChange: (
    value: string,
  ) => void;

  onEmergencyChange: (
    value: string,
  ) => void;

  onReset: () => void;
};

// ============================================================
// COMPONENT
// ============================================================

export function FacilityFilters({
  search,
  type,
  active,
  verified,
  featured,
  sponsored,
  emergency,
  onSearchChange,
  onTypeChange,
  onActiveChange,
  onVerifiedChange,
  onFeaturedChange,
  onSponsoredChange,
  onEmergencyChange,
  onReset,
  types = [],
}: Props) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">

      {/* ==================================================== */}
      {/* TOP */}
      {/* ==================================================== */}

      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
        <SlidersHorizontal
          size={18}
          className="text-slate-500"
        />

        <h2 className="text-sm font-semibold text-slate-800">
          Filters
        </h2>
        </div>
      </div>

      {/* ==================================================== */}
      {/* FILTER GRID */}
      {/* ==================================================== */}

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">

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
            placeholder="Search facility, city, phone..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />

        </div>

        {/* TYPE */}

        <select
          value={type}
          onChange={(event) =>
            onTypeChange(
              event.target.value,
            )
          }
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
        >
          <option value="">
            All Types
          </option>

          {types.map((item) => (
            <option
              key={item.id}
              value={item.slug}
            >
              {item.name}
            </option>
          ))}
        </select>

        {/* ACTIVE / STATUS */}

        <select
          value={active}
          onChange={(event) =>
            onActiveChange(
              event.target.value,
            )
          }
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
        >
          <option value="">All statuses</option>
          <option value="published">Published (Live)</option>
          <option value="scheduled">Scheduled (Future)</option>
          <option value="draft">Draft (Unpublished)</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>

        {/* VERIFIED */}

        <select
          value={verified}
          onChange={(event) =>
            onVerifiedChange(
              event.target.value,
            )
          }
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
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

        {/* FEATURED */}

        <select
          value={featured}
          onChange={(event) =>
            onFeaturedChange(
              event.target.value,
            )
          }
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
        >
          <option value="">
            Featured
          </option>

          <option value="true">
            Featured Only
          </option>

          <option value="false">
            Not Featured
          </option>
        </select>

        {/* SPONSORED */}

        <select
          value={sponsored}
          onChange={(event) =>
            onSponsoredChange(
              event.target.value,
            )
          }
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
        >
          <option value="">
            Sponsored
          </option>

          <option value="true">
            Sponsored Only
          </option>

          <option value="false">
            Not Sponsored
          </option>
        </select>

        {/* EMERGENCY */}

        <select
          value={emergency}
          onChange={(event) =>
            onEmergencyChange(
              event.target.value,
            )
          }
          className="h-10 rounded-lg border border-slate-200 bg-slate-50 px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
        >
          <option value="">
            Emergency
          </option>

          <option value="true">
            Emergency Available
          </option>

          <option value="false">
            No Emergency
          </option>
        </select>

      </div>

      {/* ==================================================== */}
      {/* RESET */}
      {/* ==================================================== */}

      <div className="mt-4 flex justify-end">

        <button
          type="button"
          onClick={onReset}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <RotateCcw
            size={15}
          />

          Reset Filters
        </button>

      </div>

    </div>
  );
}