'use client';

import {
  AlertCircle,
  PackageOpen,
  Plus,
  RefreshCw,
} from 'lucide-react';

import {
  useEffect,
  useState,
} from 'react';

import { useRouter } from 'next/navigation';

import { toast } from 'sonner';

import { useDialog } from '@/components/providers/dialog-provider';

import {
  EquipmentFilters,
} from '@/features/medical-equipment/components/equipment-filters';

import {
  EquipmentTable,
} from '@/features/medical-equipment/components/equipment-table';

import {
  EquipmentPagination,
} from '@/features/medical-equipment/components/equipment-pagination';

import {
  useMedicalEquipment,
} from '@/features/medical-equipment/hooks/use-medical-equipment';

import {
  getActiveEquipmentCategories,
} from '@/features/medical-equipment/services/equipment-category-service';

import type {
  EquipmentCategory,
} from '@/features/medical-equipment/types/equipment-category';

import type {
  MedicalEquipment,
} from '@/features/medical-equipment/types/medical-equipment';

export default function MedicalEquipmentPage() {
  const { confirm } = useDialog();
  const router = useRouter();

  // ============================================================
  // MEDICAL EQUIPMENT
  // ============================================================

  const {
    equipment,
    loading,
    error,

    search,
    setSearch,

    category,
    setCategory,

    active,
    setActive,

    featured,
    setFeatured,

    sponsored,
    setSponsored,

    page,
    setPage,

    total,
    totalPages,
    pageSize,

    actionLoadingId,

    refresh,

    removeEquipment,
    toggleStatus,
  } = useMedicalEquipment();

  // ============================================================
  // CATEGORIES
  // ============================================================

  const [
    categories,
    setCategories,
  ] = useState<EquipmentCategory[]>([]);

  const [
    categoriesLoading,
    setCategoriesLoading,
  ] = useState(false);

  // ============================================================
  // LOAD ACTIVE CATEGORIES
  // ============================================================

  useEffect(() => {
    let mounted = true;

    async function loadCategories() {
      try {
        setCategoriesLoading(true);

        const data =
          await getActiveEquipmentCategories();

        if (!mounted) {
          return;
        }

        setCategories(
          Array.isArray(data)
            ? data
            : [],
        );
      } catch (error) {
        console.error(
          'Failed to load medical equipment categories:',
          error,
        );

        if (mounted) {
          setCategories([]);
        }
      } finally {
        if (mounted) {
          setCategoriesLoading(false);
        }
      }
    }

    void loadCategories();

    return () => {
      mounted = false;
    };
  }, []);

  // ============================================================
  // VIEW
  // ============================================================

  const handleView = (
    item: MedicalEquipment,
  ) => {
    router.push(
      `/medical-equipment/${item.id}`,
    );
  };

  // ============================================================
  // EDIT
  // ============================================================

  const handleEdit = (
    item: MedicalEquipment,
  ) => {
    router.push(
      `/medical-equipment/${item.id}/edit`,
    );
  };

  // ============================================================
  // DELETE
  // ============================================================

  const handleDelete = async (
    item: MedicalEquipment,
  ) => {
    const confirmed = await confirm({
      title: 'Delete equipment',
      description: `Delete "${item.name}"? This action cannot be undone.`,
      confirmLabel: 'Delete',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    try {
      await removeEquipment(
        item.id,
      );

      toast.success(
        'Medical equipment deleted successfully.',
      );
    } catch (error) {
      console.error(
        'Delete medical equipment error:',
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to delete medical equipment.',
      );
    }
  };

  // ============================================================
  // STATUS
  // ============================================================

  const handleToggleStatus = async (
    item: MedicalEquipment,
  ) => {
    try {
      await toggleStatus(
        item,
      );

      toast.success(
        item.isActive
          ? 'Medical equipment deactivated successfully.'
          : 'Medical equipment activated successfully.',
      );
    } catch (error) {
      console.error(
        'Toggle medical equipment status error:',
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to update equipment status.',
      );
    }
  };

  // ============================================================
  // RENDER
  // ============================================================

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
                <PackageOpen
                  size={22}
                />
              </div>

              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Medical Equipment
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Manage medical equipment and
                  healthcare product information.
                </p>
              </div>

            </div>
          </div>

          <div className="flex items-center gap-2">

            {/* REFRESH */}

            <button
              type="button"
              onClick={() =>
                void refresh()
              }
              disabled={loading}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={
                  loading
                    ? 'animate-spin'
                    : ''
                }
              />

              Refresh
            </button>

            {/* CREATE */}

            <button
              type="button"
              onClick={() =>
                router.push(
                  '/medical-equipment/new',
                )
              }
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus
                size={17}
              />

              Add Equipment
            </button>

          </div>

        </div>

        {/* ================================================== */}
        {/* ERROR */}
        {/* ================================================== */}

        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">

            <AlertCircle
              size={18}
              className="shrink-0"
            />

            <span>
              {error}
            </span>

          </div>
        )}

        {/* ================================================== */}
        {/* SUMMARY */}
        {/* ================================================== */}

        <div className="mb-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

          <SummaryCard
            label="Total Equipment"
            value={total}
          />

          <SummaryCard
            label="Current Results"
            value={
              equipment.length
            }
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

          <EquipmentFilters
            search={search}
            category={category}
            active={active}
            featured={featured}
            sponsored={sponsored}

            categories={
              categories
            }

            onSearchChange={
              setSearch
            }

            onCategoryChange={
              setCategory
            }

            onActiveChange={
              setActive
            }

            onFeaturedChange={
              setFeatured
            }

            onSponsoredChange={
              setSponsored
            }

            onRefresh={
              refresh
            }

            loading={
              loading ||
              categoriesLoading
            }
          />

        </div>

        {/* ================================================== */}
        {/* TABLE */}
        {/* ================================================== */}

        <EquipmentTable
          equipment={
            equipment
          }
          loading={
            loading
          }
          actionLoadingId={
            actionLoadingId
          }
          onView={
            handleView
          }
          onEdit={
            handleEdit
          }
          onDelete={
            handleDelete
          }
          onToggleStatus={
            handleToggleStatus
          }
        />

        {/* ================================================== */}
        {/* PAGINATION */}
        {/* ================================================== */}

        {!loading &&
          totalPages > 1 && (
            <div className="mt-4 rounded-2xl border border-slate-200 bg-white">

              <EquipmentPagination
                page={
                  page
                }
                totalPages={
                  totalPages
                }
                total={
                  total
                }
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
        {new Intl.NumberFormat(
          'en-IN',
        ).format(
          Number(value) || 0,
        )}
      </p>

    </div>
  );
}