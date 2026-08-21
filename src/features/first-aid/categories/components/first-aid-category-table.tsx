"use client";

import Link from "next/link";
import { Edit3, HeartPulse, Loader2, Power, Trash2 } from "lucide-react";

import { TableSkeleton } from "@/components/common/skeleton";
import { StatusActionButton } from "@/components/common/status-action-button";
import type { FirstAidCategory } from "../types/first-aid-category";

type Props = {
  categories: FirstAidCategory[];
  loading: boolean;
  actionLoadingId: string | null;
  onToggleStatus: (category: FirstAidCategory) => void;
  onDelete?: (category: FirstAidCategory) => void;
};

export function FirstAidCategoryTable({
  categories,
  loading,
  actionLoadingId,
  onToggleStatus,
  onDelete,
}: Props) {
  if (loading) {
    return <TableSkeleton />;
  }

  if (categories.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
        <HeartPulse className="mx-auto text-slate-300" size={42} />
        <h3 className="mt-4 text-lg font-semibold text-slate-900">
          No categories found
        </h3>
        <p className="mt-1 text-sm text-slate-500">
          Create your first first aid category.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[820px]">
          <thead className="border-b border-slate-200 bg-slate-50">
            <tr>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Category
              </th>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Slug
              </th>
              <th className="px-5 py-4 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </th>
              <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {categories.map((category) => {
              const actionLoading = actionLoadingId === category.id;
              const imageUrl = category.imageUrl?.trim();

              return (
                <tr key={category.id} className="hover:bg-slate-50">
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={category.name}
                          className="h-10 w-10 rounded-xl object-cover"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-xl">
                          {category.icon ?? "🩹"}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900">
                          {category.name}
                        </p>
                        {category.description ? (
                          <p className="mt-0.5 max-w-md truncate text-xs text-slate-500">
                            {category.description}
                          </p>
                        ) : null}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <code className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-600">
                      {category.slug}
                    </code>
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={
                        category.isActive
                          ? "inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700"
                          : "inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600"
                      }
                    >
                      {category.isActive ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap justify-end gap-2">
                      <Link
                        href={`/first-aid/categories/${category.id}/edit`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        <Edit3 size={14} />
                        Edit
                      </Link>
                      <StatusActionButton
                        kind="active"
                        isOn={category.isActive}
                        appearance="chip"
                        disabled={actionLoading}
                        onClick={() => onToggleStatus(category)}
                      >
                        {actionLoading ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Power size={14} />
                        )}
                        {category.isActive ? "Deactivate" : "Activate"}
                      </StatusActionButton>
                      <button
                        type="button"
                        disabled={actionLoading || !onDelete}
                        onClick={() => onDelete?.(category)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
