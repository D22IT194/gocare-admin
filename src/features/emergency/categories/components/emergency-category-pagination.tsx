"use client";

import {
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

type Props = {
  page?: number;
  totalPages?: number;
  total?: number;
  pageSize?: number;
  onPageChange: (
    page: number,
  ) => void;
};

export function EmergencyCategoryPagination({
  page = 1,
  totalPages = 0,
  total = 0,
  pageSize = 20,
  onPageChange,
}: Props) {
  const safePage =
    Number.isFinite(page) &&
    page > 0
      ? Math.floor(page)
      : 1;

  const safeTotal =
    Number.isFinite(total) &&
    total >= 0
      ? Math.floor(total)
      : 0;

  const safePageSize =
    Number.isFinite(pageSize) &&
    pageSize > 0
      ? Math.floor(pageSize)
      : 20;

  const safeTotalPages =
    Number.isFinite(totalPages) &&
    totalPages > 0
      ? Math.floor(totalPages)
      : Math.ceil(
          safeTotal /
            safePageSize,
        );

  if (
    safeTotal === 0 ||
    safeTotalPages <= 1
  ) {
    return null;
  }

  const start =
    (safePage - 1) *
      safePageSize +
    1;

  const end = Math.min(
    safePage * safePageSize,
    safeTotal,
  );

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">

      <p className="text-sm text-slate-500">
        Showing{" "}
        <span className="font-semibold text-slate-700">
          {start}
        </span>{" "}
        to{" "}
        <span className="font-semibold text-slate-700">
          {end}
        </span>{" "}
        of{" "}
        <span className="font-semibold text-slate-700">
          {safeTotal}
        </span>
      </p>

      <div className="flex items-center gap-2">

        <button
          type="button"
          disabled={
            safePage <= 1
          }
          onClick={() =>
            onPageChange(
              safePage - 1,
            )
          }
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft
            size={16}
          />

          Previous
        </button>

        <span className="px-2 text-sm text-slate-500">
          Page{" "}
          <span className="font-semibold text-slate-700">
            {safePage}
          </span>{" "}
          of{" "}
          <span className="font-semibold text-slate-700">
            {safeTotalPages}
          </span>
        </span>

        <button
          type="button"
          disabled={
            safePage >=
            safeTotalPages
          }
          onClick={() =>
            onPageChange(
              safePage + 1,
            )
          }
          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next

          <ChevronRight
            size={16}
          />
        </button>

      </div>
    </div>
  );
}