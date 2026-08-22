"use client";

import {
  Filter,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import { useEffect, useState } from "react";

import {
  getActiveBlogCategories,
} from "../categories/services/blog-category-service";

import type {
  BlogCategory,
} from "../categories/types/blog-category";

type Props = {
  search: string;
  category: string;
  status: string;

  featured: boolean;
  sponsored: boolean;

  onSearchChange: (
    value: string,
  ) => void;

  onCategoryChange: (
    value: string,
  ) => void;

  onStatusChange: (
    value: string,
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

export function BlogFilters({
  search,
  category,
  status,
  featured,
  sponsored,
  onSearchChange,
  onCategoryChange,
  onStatusChange,
  onFeaturedChange,
  onSponsoredChange,
  onRefresh,
  loading,
}: Props) {
  const [
    categories,
    setCategories,
  ] = useState<BlogCategory[]>([]);

  const [
    categoriesLoading,
    setCategoriesLoading,
  ] = useState(true);

  const [
    categoryError,
    setCategoryError,
  ] = useState<string | null>(null);

  // ==========================================================
  // LOAD ACTIVE CATEGORIES
  // ==========================================================

  useEffect(() => {
    let mounted = true;

    async function loadCategories() {
      try {
        setCategoriesLoading(true);
        setCategoryError(null);

        const data =
          await getActiveBlogCategories();

        if (!mounted) {
          return;
        }

        setCategories(data);
      } catch (error) {
        console.error(
          "Failed to load blog categories:",
          error,
        );

        if (!mounted) {
          return;
        }

        setCategories([]);

        setCategoryError(
          error instanceof Error
            ? error.message
            : "Unable to load categories.",
        );
      } finally {
        if (mounted) {
          setCategoriesLoading(false);
        }
      }
    }

    loadCategories();

    return () => {
      mounted = false;
    };
  }, []);

  // ==========================================================
  // FILTER STATE
  // ==========================================================

  const hasFilters =
    search.length > 0 ||
    category.length > 0 ||
    status.length > 0 ||
    featured ||
    sponsored;

  const clearFilters = () => {
    onSearchChange("");
    onCategoryChange("");
    onStatusChange("");
    onFeaturedChange(false);
    onSponsoredChange(false);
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
            placeholder="Search blogs..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* CATEGORY */}

        <select
          value={category}
          onChange={(event) =>
            onCategoryChange(
              event.target.value,
            )
          }
          disabled={categoriesLoading}
          className="h-10 min-w-[180px] rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
        >
          <option value="">
            {categoriesLoading
              ? "Loading categories..."
              : "All categories"}
          </option>

          {categories.map(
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

        {/* PUBLICATION STATUS */}

        <select
          value={status}
          onChange={(event) =>
            onStatusChange(
              event.target.value,
            )
          }
          className="h-10 min-w-[160px] rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">All statuses</option>
          <option value="published">Published (Live)</option>
          <option value="scheduled">Scheduled (Future)</option>
          <option value="draft">Draft (Unpublished)</option>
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

        {/* SPONSORED */}

        <label className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={sponsored}
            onChange={(event) =>
              onSponsoredChange(
                event.target.checked,
              )
            }
            className="h-4 w-4 rounded border-slate-300 text-blue-600"
          />

          Sponsored
        </label>

        {/* CLEAR */}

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
                ? "animate-spin"
                : ""
            }
          />

          Refresh
        </button>
      </div>

      {/* CATEGORY ERROR */}

      {categoryError && (
        <p className="mt-2 text-xs text-red-500">
          {categoryError}
        </p>
      )}

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
        <Filter size={13} />

        Filter blogs by search, category, publication status (Published / Scheduled / Draft), featured or sponsored.
      </div>
    </div>
  );
}