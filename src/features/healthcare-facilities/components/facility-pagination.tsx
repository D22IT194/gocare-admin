'use client';

import {
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

type Props = {
  page: number;

  pageSize: number;

  total: number;

  totalPages: number;

  onPageChange: (
    page: number,
  ) => void;
};

export function FacilityPagination({
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
}: Props) {
  if (total === 0) {
    return null;
  }

  const start =
    (page - 1) *
      pageSize +
    1;

  const end =
    Math.min(
      page *
        pageSize,
      total,
    );

  return (
    <div className="flex flex-col gap-3 border-t border-slate-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">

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
        facilities
      </p>

      <div className="flex items-center gap-2">

        <button
          type="button"
          disabled={
            page <= 1
          }
          onClick={() =>
            onPageChange(
              page - 1,
            )
          }
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft
            size={15}
          />

          Previous
        </button>

        <div className="flex h-9 min-w-9 items-center justify-center rounded-lg bg-slate-900 px-3 text-sm font-semibold text-white">
          {page}
        </div>

        <button
          type="button"
          disabled={
            page >=
            totalPages
          }
          onClick={() =>
            onPageChange(
              page + 1,
            )
          }
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next

          <ChevronRight
            size={15}
          />
        </button>

      </div>

    </div>
  );
}