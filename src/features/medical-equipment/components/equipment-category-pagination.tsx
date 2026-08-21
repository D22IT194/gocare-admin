'use client';

import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

type Props = {
  page: number;

  totalPages: number;

  total: number;

  pageSize: number;

  onPageChange: (
    page: number,
  ) => void;
};

export function EquipmentCategoryPagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
}: Props) {
  if (total === 0) {
    return null;
  }

  const start =
    (page - 1) *
      pageSize +
    1;

  const end = Math.min(
    page * pageSize,
    total,
  );

  const canGoPrevious =
    page > 1;

  const canGoNext =
    page < totalPages;

  return (
    <div className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      {/* SUMMARY */}

      <p className="text-sm text-slate-500">
        Showing{' '}
        <span className="font-semibold text-slate-700">
          {start}
        </span>{' '}
        to{' '}
        <span className="font-semibold text-slate-700">
          {end}
        </span>{' '}
        of{' '}
        <span className="font-semibold text-slate-700">
          {total}
        </span>{' '}
        categories
      </p>

      {/* CONTROLS */}

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={
            !canGoPrevious
          }
          onClick={() =>
            onPageChange(
              page - 1,
            )
          }
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft
            size={16}
          />

          Previous
        </button>

        <div className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-blue-600 px-3 text-sm font-semibold text-white">
          {page}
        </div>

        <button
          type="button"
          disabled={
            !canGoNext
          }
          onClick={() =>
            onPageChange(
              page + 1,
            )
          }
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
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