"use client";

import { Search, Pencil, CircleCheck, CircleX, Trash2 } from "lucide-react";
import type { MedicineCategory } from "../models/medicine-category";
import Link from "next/link";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { useDialog } from "@/components/providers/dialog-provider";
import { updateMedicineCategoryStatus, deleteMedicineCategory } from "../services/medicine-category-service";
import { StatusActionButton } from "@/components/common/status-action-button";

type CategoryTableProps = {
  categories: MedicineCategory[];
  search: string;
  onSearchChange: (value: string) => void;
  onRefresh?: () => void;
  loading?: boolean;
};

export function CategoryTable({
  categories,
  search,
  onSearchChange,
  onRefresh,
  loading = false,
}: CategoryTableProps) {
  // ✅ FIXED: Hook is now inside the React component!
  const queryClient = useQueryClient();
  const { confirm } = useDialog();

  // ✅ FIXED: Handler function moved inside to access queryClient correctly
  async function handleStatusChange(category: MedicineCategory) {
    const nextStatus = !category.isActive;
    const action = nextStatus ? "activate" : "deactivate";

    const confirmed = await confirm({
      title: nextStatus ? "Activate category" : "Deactivate category",
      description: `Are you sure you want to ${action} "${category.name}"?`,
      confirmLabel: nextStatus ? "Activate" : "Deactivate",
      variant: nextStatus ? "warning" : "danger",
    });

    if (!confirmed) {
      return;
    }

    try {
      await updateMedicineCategoryStatus(category.id, nextStatus);

      onRefresh?.();
      await queryClient.invalidateQueries({
        queryKey: ["medicine-categories"],
      });

      toast.success(nextStatus ? "Category activated." : "Category deactivated.");
    } catch (error) {
      console.error("Category status error:", error);
      toast.error(
        error instanceof Error ? error.message : "Unable to update category."
      );
    }
  }

  async function handleDelete(category: MedicineCategory) {
    const confirmed = await confirm({
      title: "Delete category",
      description: `Delete "${category.name}"? Medicines using this category must be changed first.`,
      confirmLabel: "Delete",
      variant: "danger",
    });

    if (!confirmed) {
      return;
    }

    try {
      await deleteMedicineCategory(category.id);
      onRefresh?.();
      await queryClient.invalidateQueries({
        queryKey: ["medicine-categories"],
      });
      toast.success("Category deleted.");
    } catch (error) {
      console.error("Category delete error:", error);
      toast.error(
        error instanceof Error ? error.message : "Unable to delete category.",
      );
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Search Bar Input Container */}
      <div className="border-b border-slate-200 p-4">
        <div className="relative max-w-md">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search categories..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>
      </div>

      {/* Main Responsive Table Presentation */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-left">
              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Category</th>
              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Description</th>
              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Order</th>
              <th className="px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Status</th>
              <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <LoadingRows />
            ) : categories.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500">
                  No medicine categories found.
                </td>
              </tr>
            ) : (
              categories.map((category) => (
                <tr
                  key={category.id}
                  className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                >
                  {/* Title & Metadata */}
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <CategoryImage category={category} />
                      <div>
                        <p className="font-medium text-slate-900">{category.name}</p>
                        {category.iconName && (
                          <p className="mt-0.5 text-xs text-slate-400">{category.iconName}</p>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Description text snippet */}
                  <td className="max-w-sm px-5 py-4">
                    <p className="truncate text-sm text-slate-500">
                      {category.description || "—"}
                    </p>
                  </td>

                  {/* Ordering prioritization weight */}
                  <td className="px-5 py-4 text-sm font-medium text-slate-700">
                    {category.sortOrder}
                  </td>

                  {/* Live Status Badge column */}
                  <td className="px-5 py-4">
                    <StatusBadge active={category.isActive} />
                  </td>

                  {/* Operational Manipulation triggers */}
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap justify-end gap-2">
                      <Link
                        href={`/medicines/categories/${category.id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Pencil size={15} />
                        Edit
                      </Link>

                      <StatusActionButton
                        kind="active"
                        isOn={category.isActive}
                        appearance="chip"
                        onClick={() => handleStatusChange(category)}
                      >
                        {category.isActive ? (
                          <>
                            <CircleX size={15} />
                            Deactivate
                          </>
                        ) : (
                          <>
                            <CircleCheck size={15} />
                            Activate
                          </>
                        )}
                      </StatusActionButton>

                      <button
                        type="button"
                        onClick={() => void handleDelete(category)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
                      >
                        <Trash2 size={15} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================================
   INNER PRESENTATIONAL COMPONENTS
   ============================================================================ */

function CategoryImage({ category }: { category: MedicineCategory }) {
  if (!category.imageUrl) {
    return (
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-600">
        {category.name.charAt(0).toUpperCase()}
      </div>
    );
  }
  return (
    <img
      src={category.imageUrl}
      alt={category.name}
      className="h-10 w-10 shrink-0 rounded-lg object-cover"
    />
  );
}

function StatusBadge({ active }: { active: boolean }) {
  return (
    <span
      className={
        active
          ? "inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
          : "inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-500"
      }
    >
      {active ? "Active" : "Inactive"}
    </span>
  );
}

function LoadingRows() {
  return (
    <>
      {Array.from({ length: 5 }).map((_, index) => (
        <tr key={index} className="border-b border-slate-100">
          <td className="px-5 py-5"><div className="h-10 w-40 animate-pulse rounded bg-slate-100" /></td>
          <td className="px-5 py-5"><div className="h-4 w-64 animate-pulse rounded bg-slate-100" /></td>
          <td className="px-5 py-5"><div className="h-4 w-8 animate-pulse rounded bg-slate-100" /></td>
          <td className="px-5 py-5"><div className="h-6 w-16 animate-pulse rounded-full bg-slate-100" /></td>
          <td className="px-5 py-5"><div className="ml-auto h-8 w-20 animate-pulse rounded bg-slate-100" /></td>
        </tr>
      ))}
    </>
  );
}
