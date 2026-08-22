"use client";

import {
  Eye,
  Pencil,
  Pill,
  Power,
  Trash2,
} from "lucide-react";

import Link from "next/link";

import type { Medicine } from "../types/medicine";

import { StatusActionButton } from "@/components/common/status-action-button";
import { PublicationStatusBadge } from "@/components/common/publication-status-badge";

type MedicineTableProps = {
  medicines?: Medicine[];

  loading?: boolean;

  onToggleStatus: (
    medicine: Medicine,
  ) => void;

  onDelete?: (
    medicine: Medicine,
  ) => void;

  actionLoadingId?: string | null;
};

export function MedicineTable({
  medicines,
  loading = false,
  onToggleStatus,
  onDelete,
  actionLoadingId = null,
}: MedicineTableProps) {
  const safeMedicines =
    medicines ?? [];

  /*
   * LOADING
   */

  if (loading) {
    return <MedicineTableSkeleton />;
  }

  /*
   * EMPTY
   */

  if (safeMedicines.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
          <Pill size={28} />
        </div>

        <h3 className="mt-4 text-base font-semibold text-slate-900">
          No medicines found
        </h3>

        <p className="mt-1 text-sm text-slate-500">
          Try changing your search or
          filters.
        </p>
      </div>
    );
  }

  /*
   * TABLE
   */

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[950px] text-left">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Medicine
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Category
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Featured
              </th>

              <th className="px-5 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Views
              </th>

              <th className="px-5 py-4 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {safeMedicines.map(
              (medicine) => (
                <MedicineRow
                  key={medicine.id}
                  medicine={medicine}
                  onToggleStatus={onToggleStatus}
                  onDelete={onDelete}
                  actionLoading={actionLoadingId === medicine.id}
                />
              ),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================
   MEDICINE ROW
   ============================================================ */

function MedicineRow({
  medicine,
  onToggleStatus,
  onDelete,
  actionLoading,
}: {
  medicine: Medicine;
  onToggleStatus?: (medicine: Medicine) => void;
  onDelete?: (medicine: Medicine) => void;
  actionLoading: boolean;
}) {
  return (
    <tr className="transition-colors hover:bg-slate-50">
      {/* MEDICINE */}

      <td className="px-5 py-4">
        <div className="flex items-center gap-3">
          <MedicineThumbnail
            imageUrl={
              medicine.imageUrl
            }
          />

          <div className="min-w-0">
            <Link
              href={`/medicines/${medicine.id}`}
              className="block max-w-[260px] truncate text-sm font-semibold text-slate-900 hover:text-blue-600"
            >
              {medicine.name}
            </Link>

            {medicine.genericName && (
              <p className="mt-0.5 max-w-[260px] truncate text-xs text-slate-500">
                {
                  medicine.genericName
                }
              </p>
            )}
          </div>
        </div>
      </td>

      {/* CATEGORY */}

      <td className="px-5 py-4">
        <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
          {getMedicineCategoryName(
            medicine,
          )}
        </span>
      </td>

      {/* STATUS */}

      <td className="px-5 py-4">
        <PublicationStatusBadge
          isActive={medicine.isActive}
          publishedAt={(medicine as unknown as Record<string, unknown>)?.publishedAt as string}
        />
      </td>

      {/* FEATURED */}

      <td className="px-5 py-4">
        {medicine.isFeatured ? (
          <span className="inline-flex rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
            Featured
          </span>
        ) : (
          <span className="text-xs text-slate-400">
            —
          </span>
        )}
      </td>

      {/* VIEWS */}

      <td className="px-5 py-4">
        <span className="text-sm text-slate-600">
          {medicine.viewCount ??
            0}
        </span>
      </td>

      {/* ACTIONS */}

      <td className="px-5 py-4">
        <div className="flex flex-wrap justify-end gap-2">
          <Link
            href={`/medicines/${medicine.id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Eye size={14} />
            View
          </Link>
          <Link
            href={`/medicines/${medicine.id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Pencil size={14} />
            Edit
          </Link>
          {onToggleStatus ? (
            <StatusActionButton
              kind="active"
              isOn={medicine.isActive}
              appearance="chip"
              disabled={actionLoading}
              onClick={() => onToggleStatus(medicine)}
            >
              <Power size={14} />
              {medicine.isActive ? "Deactivate" : "Activate"}
            </StatusActionButton>
          ) : null}
          <button
            type="button"
            disabled={actionLoading || !onDelete}
            onClick={() => onDelete?.(medicine)}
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

/* ============================================================
   STATUS BADGE
   ============================================================ */

function StatusBadge({
  active,
}: {
  active: boolean;
}) {
  if (active) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
        Active
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
      <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
      Inactive
    </span>
  );
}

/* ============================================================
   CATEGORY NAME
   ============================================================ */

function getMedicineCategoryName(
  medicine: Medicine,
) {
  /*
   * Your API currently returns categoryName,
   * while your Medicine type doesn't contain it.
   *
   * Therefore we safely read it here.
   */

  const medicineWithCategory =
    medicine as Medicine & {
      categoryName?: string | null;
    };

  return (
    medicineWithCategory.categoryName ||
    medicine.category ||
    "Uncategorized"
  );
}

/* ============================================================
   THUMBNAIL
   ============================================================ */

function MedicineThumbnail({
  imageUrl,
}: {
  imageUrl?: string | null;
}) {
  if (
    !imageUrl ||
    !imageUrl.trim()
  ) {
    return (
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
        <Pill size={20} />
      </div>
    );
  }

  return (
    <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
      <img
        src={imageUrl}
        alt=""
        className="h-full w-full object-cover"
      />
    </div>
  );
}

/* ============================================================
   TABLE SKELETON
   ============================================================ */

function MedicineTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="space-y-4 p-5">
        {Array.from({
          length: 8,
        }).map((_, index) => (
          <div
            key={index}
            className="flex animate-pulse items-center gap-4"
          >
            <div className="h-11 w-11 rounded-xl bg-slate-200" />

            <div className="flex-1 space-y-2">
              <div className="h-4 w-48 rounded bg-slate-200" />

              <div className="h-3 w-32 rounded bg-slate-200" />
            </div>

            <div className="hidden h-6 w-20 rounded bg-slate-200 sm:block" />

            <div className="hidden h-6 w-16 rounded bg-slate-200 md:block" />

            <div className="h-7 w-20 rounded bg-slate-200" />
          </div>
        ))}
      </div>
    </div>
  );
}