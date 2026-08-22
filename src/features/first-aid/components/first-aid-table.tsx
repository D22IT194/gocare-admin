"use client";

import Link from "next/link";

import {
  Edit,
  Eye,
  Power,
  Trash2,
} from "lucide-react";

import { TableSkeleton } from "@/components/common/skeleton";

import type {
  FirstAid,
} from "../types/first-aid";

import {
  FirstAidStatusBadge,
} from "./first-aid-status-badge";

import { StatusActionButton } from "@/components/common/status-action-button";
import { PublicationStatusBadge } from "@/components/common/publication-status-badge";

type Props = {
  firstAid: FirstAid[];

  loading: boolean;

  actionLoadingId:
    | string
    | null;

  onToggleStatus: (
    firstAid: FirstAid,
  ) => void;

  onDelete?: (firstAid: FirstAid) => void;
};

function FirstAidRow({
  firstAid,
  actionLoading,
  onToggleStatus,
  onDelete,
}: {
  firstAid: FirstAid;
  actionLoading: boolean;
  onToggleStatus: (
    firstAid: FirstAid,
  ) => void;
  onDelete?: (firstAid: FirstAid) => void;
}) {
  return (
    <tr className="border-b border-slate-100 last:border-0 hover:bg-slate-50">

      {/* TITLE */}

      <td className="px-5 py-4">

        <div className="flex items-center gap-3">

          <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-blue-50 text-xl">

            {firstAid.imageUrl ? (
              <img
                src={
                  firstAid.imageUrl
                }
                alt={
                  firstAid.title
                }
                className="h-full w-full object-cover"
              />
            ) : (
              firstAid.icon ||
              "🩹"
            )}

          </div>

          <div className="min-w-0">

            <p className="truncate font-semibold text-slate-900">
              {firstAid.title}
            </p>

            <p className="truncate text-xs text-slate-400">
              {firstAid.slug}
            </p>

          </div>

        </div>

      </td>

      {/* CATEGORY */}

      <td className="px-5 py-4 text-sm text-slate-600">
        {firstAid.category ||
          "—"}
      </td>

      {/* STEPS */}

      <td className="px-5 py-4 text-sm text-slate-600">
        {firstAid.steps?.length ??
          0}
      </td>

      {/* VIDEOS */}

      <td className="px-5 py-4 text-sm text-slate-600">
        {firstAid.videos?.length ??
          0}
      </td>

      {/* PRODUCTS */}

      <td className="px-5 py-4 text-sm text-slate-600">
        {firstAid.products?.length ??
          0}
      </td>

      {/* STATUS */}

      <td className="px-5 py-4">
        <PublicationStatusBadge
          isActive={firstAid.isActive}
          publishedAt={firstAid.publishedAt}
        />
      </td>

      {/* FEATURED */}

      <td className="px-5 py-4">

        {firstAid.isFeatured ? (
          <span className="text-xs font-semibold text-amber-600">
            Featured
          </span>
        ) : (
          <span className="text-xs text-slate-400">
            —
          </span>
        )}

      </td>

      {/* ACTIONS */}

      <td className="px-5 py-4">

        <div className="flex flex-wrap items-center justify-end gap-2">

          <Link
            href={`/first-aid/${firstAid.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Eye size={14} />
            View
          </Link>

          <Link
            href={`/first-aid/${firstAid.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Edit size={14} />
            Edit
          </Link>

          <StatusActionButton
            kind="active"
            isOn={firstAid.isActive}
            appearance="chip"
            disabled={actionLoading}
            onClick={() => onToggleStatus(firstAid)}
          >
            <Power size={14} />
            {firstAid.isActive ? "Deactivate" : "Activate"}
          </StatusActionButton>

          <button
            type="button"
            disabled={actionLoading || !onDelete}
            onClick={() => onDelete?.(firstAid)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
          >
            <Trash2 size={14} />
            Delete
          </button>

        </div>

      </td>

    </tr>
  );
}

export function FirstAidTable({
  firstAid,
  loading,
  actionLoadingId,
  onToggleStatus,
  onDelete,
}: Props) {
  if (loading) {
    return <TableSkeleton />;
  }

  if (
    firstAid.length === 0
  ) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">

        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
          🩹
        </div>

        <h3 className="mt-4 font-semibold text-slate-900">
          No first aid guides
          found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Create your first
          first aid guide to
          get started.
        </p>

      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      <div className="overflow-x-auto">

        <table className="w-full min-w-[1000px]">

          <thead className="border-b border-slate-200 bg-slate-50">

            <tr className="text-left text-xs font-semibold uppercase tracking-wide text-slate-500">

              <th className="px-5 py-4">
                First Aid
              </th>

              <th className="px-5 py-4">
                Category
              </th>

              <th className="px-5 py-4">
                Steps
              </th>

              <th className="px-5 py-4">
                Videos
              </th>

              <th className="px-5 py-4">
                Products
              </th>

              <th className="px-5 py-4">
                Status
              </th>

              <th className="px-5 py-4">
                Featured
              </th>

              <th className="px-5 py-4 text-right">
                Actions
              </th>

            </tr>

          </thead>

          <tbody>

            {firstAid.map(
              (item) => (
                <FirstAidRow
                  key={item.id}
                  firstAid={item}
                  actionLoading={
                    actionLoadingId ===
                    item.id
                  }
                  onToggleStatus={
                    onToggleStatus
                  }
                  onDelete={onDelete}
                />
              ),
            )}

          </tbody>

        </table>

      </div>

    </div>
  );
}