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

export function DoctorPagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
}: Props) {
  if (
    total === 0 ||
    totalPages <= 1
  ) {
    return null;
  }

  const start =
    (page - 1) * pageSize + 1;

  const end =
    Math.min(
      page * pageSize,
      total,
    );

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 pt-4 sm:flex-row sm:items-center sm:justify-between">

      {/* ================================================== */}
      {/* RESULT COUNT */}
      {/* ================================================== */}

      <p className="text-sm text-slate-500">
        Showing{' '}
        <span className="font-semibold text-slate-700">
          {start}
        </span>
        {' '}to{' '}
        <span className="font-semibold text-slate-700">
          {end}
        </span>
        {' '}of{' '}
        <span className="font-semibold text-slate-700">
          {total}
        </span>
        {' '}doctors
      </p>

      {/* ================================================== */}
      {/* CONTROLS */}
      {/* ================================================== */}

      <div className="flex items-center gap-2">

        <button
          type="button"
          disabled={page <= 1}
          onClick={() =>
            onPageChange(
              page - 1,
            )
          }
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <ChevronLeft
            size={16}
          />

          Previous
        </button>

        <span className="px-2 text-sm font-semibold text-slate-600">
          {page} / {totalPages}
        </span>

        <button
          type="button"
          disabled={
            page >= totalPages
          }
          onClick={() =>
            onPageChange(
              page + 1,
            )
          }
          className="inline-flex h-9 items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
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