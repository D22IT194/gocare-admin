"use client";

import { Pill, Plus, RefreshCw } from "lucide-react";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import { useMedicineCategories } from "@/features/medicines/categories/hooks/use-medicine-categories";
import { CategoryTable } from "@/features/medicines/categories/components/category-table";

export default function MedicineCategoriesPage() {
  const router = useRouter();
  const [search, setSearch] = useState("");

  const { categories, loading, error, refresh, isRefreshing } =
    useMedicineCategories();

  const filteredCategories = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) {
      return categories;
    }

    return categories.filter(
      (category) =>
        category.name.toLowerCase().includes(value) ||
        category.description?.toLowerCase().includes(value),
    );
  }, [categories, search]);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Pill size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Medicine Categories
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Manage categories used by the GoCare medicine section.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={isRefreshing}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={isRefreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => router.push("/medicines/categories/new")}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={18} />
              Add category
            </button>
          </div>
        </div>

        {error ? (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          <SummaryCard label="Total categories" value={categories.length} />
          <SummaryCard
            label="Active"
            value={categories.filter((item) => item.isActive).length}
          />
          <SummaryCard
            label="Inactive"
            value={categories.filter((item) => !item.isActive).length}
          />
        </div>

        <CategoryTable
          categories={filteredCategories}
          search={search}
          onSearchChange={setSearch}
          onRefresh={refresh}
          loading={loading}
        />
      </div>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}
