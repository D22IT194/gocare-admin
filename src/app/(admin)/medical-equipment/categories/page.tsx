'use client';

import {
  Plus,
  Tags,
} from 'lucide-react';

import {
  useRouter,
} from 'next/navigation';

import { toast } from 'sonner';

import { useDialog } from '@/components/providers/dialog-provider';

import {
  EquipmentCategoryFilters,
} from '@/features/medical-equipment/components/equipment-category-filters';

import {
  EquipmentCategoryPagination,
} from '@/features/medical-equipment/components/equipment-category-pagination';

import {
  EquipmentCategoryTable,
} from '@/features/medical-equipment/components/equipment-category-table';

import {
  useEquipmentCategories,
} from '@/features/medical-equipment/hooks/use-equipment-categories';

import type { EquipmentCategory } from '@/features/medical-equipment/types/equipment-category';

export default function MedicalEquipmentCategoriesPage() {
  const router = useRouter();
  const { confirm } = useDialog();

  const {
    categories,
    loading,
    error,

    search,
    setSearch,

    active,
    setActive,

    page,
    setPage,

    total,
    totalPages,
    pageSize,

    actionLoadingId,

    toggleStatus,
    remove,
    refresh,
  } = useEquipmentCategories();

  async function handleDelete(category: EquipmentCategory) {
    const confirmed = await confirm({
      title: 'Delete category',
      description: `Delete "${category.name}"? Equipment using this category must be changed first.`,
      confirmLabel: 'Delete',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    try {
      await remove(category);
      toast.success('Category deleted.');
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to delete category.',
      );
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">

        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Tags size={22} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  Medical Equipment Categories
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Manage categories used by
                  medical equipment.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              router.push(
                '/medical-equipment/categories/new',
              )
            }
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={17} />

            Add Category
          </button>
        </div>

        {/* ================================================== */}
        {/* SUMMARY */}
        {/* ================================================== */}

        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          <SummaryCard
            label="Total Categories"
            value={total}
          />

          <SummaryCard
            label="Current Page"
            value={page}
          />

          <SummaryCard
            label="Total Pages"
            value={totalPages}
          />
        </div>

        {/* ================================================== */}
        {/* FILTERS */}
        {/* ================================================== */}

        <div className="mb-5">
          <EquipmentCategoryFilters
            search={search}
            active={active}
            onSearchChange={(
              value,
            ) => {
              setSearch(value);
            }}
            onActiveChange={(
              value,
            ) => {
              setActive(value);
            }}
            onRefresh={() =>
              void refresh()
            }
            loading={loading}
          />
        </div>

        {/* ================================================== */}
        {/* ERROR */}
        {/* ================================================== */}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        {/* ================================================== */}
        {/* TABLE */}
        {/* ================================================== */}

        {loading ? (
          <EquipmentCategoryTableSkeleton />
        ) : (
          <EquipmentCategoryTable
            categories={
              categories
            }
            loading={loading}
            actionLoadingId={
              actionLoadingId
            }
            onView={(
              category,
            ) => {
              router.push(
                `/medical-equipment/categories/${category.id}`,
              );
            }}
            onEdit={(
              category,
            ) => {
              router.push(
                `/medical-equipment/categories/${category.id}/edit`,
              );
            }}
            onToggleStatus={(
              category,
            ) => {
              void toggleStatus(
                category,
              );
            }}
            onDelete={(category) => {
              void handleDelete(category);
            }}
          />
        )}

        {/* ================================================== */}
        {/* PAGINATION */}
        {/* ================================================== */}

        {!loading && (
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white">
            <EquipmentCategoryPagination
              page={page}
              totalPages={
                totalPages
              }
              total={total}
              pageSize={
                pageSize
              }
              onPageChange={
                setPage
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================
// SUMMARY CARD
// ============================================================

function SummaryCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">
        {label}
      </p>

      <p className="mt-2 text-2xl font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}

// ============================================================
// SKELETON
// ============================================================

function EquipmentCategoryTableSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="space-y-0">
        {Array.from({
          length: 8,
        }).map((_, index) => (
          <div
            key={index}
            className="flex animate-pulse items-center gap-5 border-b border-slate-100 px-5 py-5"
          >
            <div className="h-10 w-10 rounded-lg bg-slate-100" />

            <div className="flex-1 space-y-2">
              <div className="h-3 w-40 rounded bg-slate-100" />

              <div className="h-2.5 w-28 rounded bg-slate-100" />
            </div>

            <div className="hidden h-6 w-32 rounded bg-slate-100 sm:block" />

            <div className="hidden h-3 w-44 rounded bg-slate-100 md:block" />

            <div className="h-6 w-16 rounded-full bg-slate-100" />

            <div className="h-8 w-28 rounded-lg bg-slate-100" />
          </div>
        ))}
      </div>
    </div>
  );
}