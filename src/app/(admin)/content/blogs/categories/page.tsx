"use client";

import Link from "next/link";

import {
  Plus,
  Search,
  RefreshCw,
  Tags,
} from "lucide-react";

import {
  useBlogCategories,
} from "@/features/blogs/categories/hooks/use-blog-categories";

import {
  BlogCategoryTable,
} from "@/features/blogs/categories/components/blog-category-table";

import {
  BlogCategoryPagination,
} from "@/features/blogs/categories/components/blog-category-pagination";

export default function BlogCategoriesPage() {
  const {
    categories,

    loading,

    error,

    search,

    setSearch,

    active,

    setActive,

    page,

    setPage,

    total,

    totalPages,

    pageSize,

    actionLoadingId,

    toggleStatus,

    removeCategory,

    refresh,
  } =
    useBlogCategories();

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Tags
                  size={20}
                />
              </div>

              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Blog Categories
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Manage categories used by your blog articles.
                </p>
              </div>
            </div>
          </div>

          <Link
            href="/content/blogs/categories/new"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus
              size={17}
            />

            Add Category
          </Link>
        </div>

        {/* ================================================== */}
        {/* FILTERS */}
        {/* ================================================== */}

        <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row">
            {/* SEARCH */}

            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                value={search}
                onChange={(
                  event,
                ) => {
                  setSearch(
                    event.target
                      .value,
                  );

                  setPage(1);
                }}
                placeholder="Search categories..."
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            {/* STATUS */}

            <select
              value={
                active ===
                undefined
                  ? "all"
                  : String(
                      active,
                    )
              }
              onChange={(
                event,
              ) => {
                const value =
                  event.target
                    .value;

                setActive(
                  value ===
                    "all"
                    ? undefined
                    : value ===
                      "true",
                );

                setPage(1);
              }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">
                All Status
              </option>

              <option value="true">
                Active
              </option>

              <option value="false">
                Inactive
              </option>
            </select>

            {/* REFRESH */}

            <button
              type="button"
              onClick={
                refresh
              }
              disabled={
                loading
              }
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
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
        </div>

        {/* ================================================== */}
        {/* ERROR */}
        {/* ================================================== */}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* ================================================== */}
        {/* SUMMARY */}
        {/* ================================================== */}

        <div className="mb-4">
          <p className="text-sm font-semibold text-slate-800">
            {total}{" "}
            {total === 1
              ? "category"
              : "categories"}
          </p>

          <p className="text-xs text-slate-400">
            Current filtered results
          </p>
        </div>

        {/* ================================================== */}
        {/* TABLE */}
        {/* ================================================== */}

        <BlogCategoryTable
          categories={
            categories
          }
          loading={
            loading
          }
          actionLoadingId={
            actionLoadingId
          }
          onToggleStatus={
            toggleStatus
          }
          onDelete={removeCategory}
        />

        {/* ================================================== */}
        {/* PAGINATION */}
        {/* ================================================== */}

        <div className="mt-5">
          <BlogCategoryPagination
            page={page}
            totalPages={
              totalPages
            }
            total={total}
            pageSize={
              pageSize
            }
            onPageChange={
              setPage
            }
          />
        </div>
      </div>
    </div>
  );
}