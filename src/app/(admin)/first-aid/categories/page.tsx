"use client";

import { HeartPulse, Plus, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Skeleton } from "@/components/common/skeleton";

import { useDialog } from "@/components/providers/dialog-provider";
import { FirstAidCategoryPagination } from "@/features/first-aid/categories/components/first-aid-category-pagination";
import { FirstAidCategoryTable } from "@/features/first-aid/categories/components/first-aid-category-table";
import { useFirstAidCategories } from "@/features/first-aid/categories/hooks/use-first-aid-categories";
import {
  activateFirstAidCategory,
  deactivateFirstAidCategory,
  deleteFirstAidCategory,
} from "@/features/first-aid/categories/services/first-aid-category-service";
import type { FirstAidCategory } from "@/features/first-aid/categories/types/first-aid-category";

export default function FirstAidCategoriesPage() {
  const router = useRouter();
  const { confirm, alert } = useDialog();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [active, setActive] = useState<"" | "true" | "false">("");
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const { categories, total, totalPages, pageSize, loading, error, refresh } =
    useFirstAidCategories({
      search: search.trim() || undefined,
      active: active === "" ? undefined : active === "true",
      page,
    });

  async function handleToggleStatus(category: FirstAidCategory) {
    const action = category.isActive ? "Deactivate" : "Activate";
    const confirmed = await confirm({
      title: `${action} category`,
      description: `${action} "${category.name}"?`,
      confirmLabel: action,
      variant: category.isActive ? "danger" : "warning",
    });

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(category.id);
      if (category.isActive) {
        await deactivateFirstAidCategory(category.id);
      } else {
        await activateFirstAidCategory(category.id);
      }
      await refresh();
    } catch (toggleError) {
      console.error("Failed to update first aid category:", toggleError);
      await alert({
        title: "Unable to update category",
        description:
          toggleError instanceof Error
            ? toggleError.message
            : "Unable to update category.",
        variant: "danger",
      });
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleDelete(category: FirstAidCategory) {
    const confirmed = await confirm({
      title: "Delete category",
      description: `Delete "${category.name}"? Guides using this category must be changed first.`,
      confirmLabel: "Delete",
      variant: "danger",
    });

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(category.id);
      await deleteFirstAidCategory(category.id);
      toast.success("Category deleted.");
      await refresh();
    } catch (deleteError) {
      toast.error(
        deleteError instanceof Error
          ? deleteError.message
          : "Unable to delete category.",
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <HeartPulse size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                First Aid Categories
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Organize first aid guides for the GoCare app.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => void refresh()}
              disabled={loading}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
            <button
              type="button"
              onClick={() => router.push("/first-aid/categories/new")}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={17} />
              Add category
            </button>
          </div>
        </div>

        {error ? (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Search
              </label>
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search categories..."
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </label>
              <select
                value={active}
                onChange={(event) => {
                  setActive(event.target.value as "" | "true" | "false");
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              >
                <option value="">All</option>
                <option value="true">Active</option>
                <option value="false">Inactive</option>
              </select>
            </div>
          </div>
        </div>

        <div className="mb-3 text-sm text-slate-500">
          {loading ? (
            <Skeleton className="h-4 w-40" />
          ) : (
            `${total} categor${total === 1 ? "y" : "ies"} found`
          )}
        </div>

        <FirstAidCategoryTable
          categories={categories}
          loading={loading}
          actionLoadingId={actionLoadingId}
          onToggleStatus={handleToggleStatus}
          onDelete={(category) => {
            void handleDelete(category);
          }}
        />

        {!loading && total > 0 ? (
          <FirstAidCategoryPagination
            page={page}
            totalPages={totalPages}
            total={total}
            pageSize={pageSize}
            onPageChange={setPage}
          />
        ) : null}
      </div>
    </div>
  );
}
