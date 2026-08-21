"use client";

import { Plus, Search, Siren } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useDialog } from "@/components/providers/dialog-provider";
import { EmergencyCategoryPagination } from "@/features/emergency/categories/components/emergency-category-pagination";
import { EmergencyCategoryTable } from "@/features/emergency/categories/components/emergency-category-table";
import { useEmergencyCategories } from "@/features/emergency/categories/hooks/use-emergency-categories";
import type { EmergencyCategory } from "@/features/emergency/categories/types/emergency-category";

export default function EmergencyCategoriesPage() {
  const router = useRouter();
  const { confirm } = useDialog();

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
    remove,
  } = useEmergencyCategories();

  async function handleDelete(category: EmergencyCategory) {
    const confirmed = await confirm({
      title: "Delete category",
      description: `Delete "${category.name}"? Contacts using this category must be changed first.`,
      confirmLabel: "Delete",
      variant: "danger",
    });

    if (!confirmed) {
      return;
    }

    try {
      await remove(category);
      toast.success("Category deleted.");
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete category.",
      );
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Siren size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Emergency Categories
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Group emergency contacts for the GoCare app.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push("/emergency/categories/new")}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
          >
            <Plus size={17} />
            Add category
          </button>
        </div>

        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          <SummaryCard label="Total categories" value={total} />
          <SummaryCard label="Current page" value={page} />
          <SummaryCard label="Total pages" value={totalPages} />
        </div>

        <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search categories..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <select
              value={active === undefined ? "all" : String(active)}
              onChange={(event) => {
                const value = event.target.value;
                setActive(
                  value === "all" ? undefined : value === "true",
                );
                setPage(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
            >
              <option value="all">All status</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
          </div>
        </div>

        {error ? (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <EmergencyCategoryTable
          categories={categories}
          loading={loading}
          actionLoadingId={actionLoadingId}
          onEdit={(category) =>
            router.push(`/emergency/categories/${category.id}/edit`)
          }
          onToggleStatus={toggleStatus}
          onDelete={(category) => {
            void handleDelete(category);
          }}
        />

        <div className="mt-5">
          <EmergencyCategoryPagination
            page={page}
            totalPages={totalPages}
            total={total}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        </div>
      </div>
    </div>
  );
}

function SummaryCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
        {label}
      </p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}
