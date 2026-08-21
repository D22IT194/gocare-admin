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

export function EquipmentPagination({
  page,
  totalPages,
  total,
  pageSize,
  onPageChange,
}: Props) {
  // ==========================================================
  // EMPTY
  // ==========================================================

  if (total === 0) {
    return (
      <div className="flex items-center justify-center px-4 py-4">
        <p className="text-sm text-slate-500">
          No equipment found.
        </p>
      </div>
    );
  }

  // ==========================================================
  // SAFE VALUES
  // ==========================================================

  const safeTotalPages =
    Math.max(
      1,
      totalPages,
    );

  const safePage =
    Math.min(
      Math.max(page, 1),
      safeTotalPages,
    );

  const start =
    (safePage - 1) *
      pageSize +
    1;

  const end =
    Math.min(
      safePage * pageSize,
      total,
    );

  // ==========================================================
  // PAGE NUMBERS
  // ==========================================================

  const pageNumbers =
    getPageNumbers(
      safePage,
      safeTotalPages,
    );

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">

      {/* ================================================== */}
      {/* SUMMARY */}
      {/* ================================================== */}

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
        equipment
      </p>

      {/* ================================================== */}
      {/* CONTROLS */}
      {/* ================================================== */}

      <div className="flex items-center gap-1">

        {/* PREVIOUS */}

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
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Previous page"
        >
          <ChevronLeft
            size={16}
          />
        </button>

        {/* PAGE NUMBERS */}

        {pageNumbers.map(
          (
            pageNumber,
            index,
          ) => {
            if (
              pageNumber ===
              'ellipsis'
            ) {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="inline-flex h-9 min-w-9 items-center justify-center px-1 text-sm text-slate-400"
                >
                  ...
                </span>
              );
            }

            const isCurrent =
              pageNumber ===
              safePage;

            return (
              <button
                key={pageNumber}
                type="button"
                onClick={() =>
                  onPageChange(
                    pageNumber,
                  )
                }
                className={
                  isCurrent
                    ? 'inline-flex h-9 min-w-9 items-center justify-center rounded-lg bg-blue-600 px-2 text-sm font-semibold text-white'
                    : 'inline-flex h-9 min-w-9 items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50'
                }
                aria-current={
                  isCurrent
                    ? 'page'
                    : undefined
                }
              >
                {pageNumber}
              </button>
            );
          },
        )}

        {/* NEXT */}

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
          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Next page"
        >
          <ChevronRight
            size={16}
          />
        </button>
      </div>
    </div>
  );
}

// ============================================================
// PAGE NUMBER GENERATOR
// ============================================================

function getPageNumbers(
  currentPage: number,
  totalPages: number,
): Array<
  number | 'ellipsis'
> {
  // ----------------------------------------------------------
  // SMALL NUMBER OF PAGES
  // ----------------------------------------------------------

  if (totalPages <= 7) {
    return Array.from(
      {
        length: totalPages,
      },
      (_, index) =>
        index + 1,
    );
  }

  // ----------------------------------------------------------
  // FIRST PAGES
  // ----------------------------------------------------------

  if (currentPage <= 4) {
    return [
      1,
      2,
      3,
      4,
      5,
      'ellipsis',
      totalPages,
    ];
  }

  // ----------------------------------------------------------
  // LAST PAGES
  // ----------------------------------------------------------

  if (
    currentPage >=
    totalPages - 3
  ) {
    return [
      1,
      'ellipsis',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  // ----------------------------------------------------------
  // MIDDLE
  // ----------------------------------------------------------

  return [
    1,
    'ellipsis',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    'ellipsis',
    totalPages,
  ];
}