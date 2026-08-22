'use client';

import {
  Building2,
  Plus,
  RefreshCcw,
} from 'lucide-react';

import {
  useRouter,
} from 'next/navigation';

import {
  useMemo,
  useState,
} from 'react';

import {
  toast,
} from 'sonner';

import {
  FacilityDeleteDialog,
} from '@/features/healthcare-facilities/components/facility-delete-dialog';
import {
  FacilityEmptyState,
} from '@/features/healthcare-facilities/components/facility-empty-state';

import {
  FacilityErrorState,
} from '@/features/healthcare-facilities/components/facility-error-state';

import {
  FacilityFilters,
} from '@/features/healthcare-facilities/components/facility-filters';

import {
  FacilityLoadingState,
} from '@/features/healthcare-facilities/components/facility-loading-state';

import {
  FacilityPagination,
} from '@/features/healthcare-facilities/components/facility-pagination';

import {
  FacilityTable,
} from '@/features/healthcare-facilities/components/facility-table';

import {
  useHealthcareFacilities,
} from '@/features/healthcare-facilities/hooks/use-healthcare-facility';

import {
  useFacilityTypes,
} from '@/features/healthcare-facilities/hooks/use-facility-types';

import {
  deleteHealthcareFacility,
  toggleHealthcareFacilityFeatured,
  toggleHealthcareFacilitySponsored,
  toggleHealthcareFacilityStatus,
  toggleHealthcareFacilityVerification,
} from '@/features/healthcare-facilities/services/healthcare-facility-service';

import type {
  HealthcareFacility,
} from '@/features/healthcare-facilities/types/healthcare-facility';

// ============================================================
// PAGE
// ============================================================

export default function HealthcareFacilitiesPage() {
  const {
    types,
  } =
    useFacilityTypes(
      true,
    );

  const router =
    useRouter();

  // ==========================================================
  // FILTER STATE
  // ==========================================================

  const [
    search,
    setSearch,
  ] = useState('');

  const [
    type,
    setType,
  ] = useState('');

  const [
    active,
    setActive,
  ] = useState('');

  const [
    verified,
    setVerified,
  ] = useState('');

  const [
    featured,
    setFeatured,
  ] = useState('');

  const [
    sponsored,
    setSponsored,
  ] = useState('');

  const [
    emergency,
    setEmergency,
  ] = useState('');

  const [
    page,
    setPage,
  ] = useState(1);

  // ==========================================================
  // ACTION LOADING
  // ==========================================================

  const [
    actionLoading,
    setActionLoading,
  ] = useState(false);

  const [
    facilityToDelete,
    setFacilityToDelete,
  ] = useState<HealthcareFacility | null>(null);

  const [
    deleting,
    setDeleting,
  ] = useState(false);

  // ==========================================================
  // QUERY PARAMS
  // ==========================================================

  const params =
    useMemo(
      () => ({
        search:
          search.trim() ||
          undefined,

        type:
          type ||
          undefined,

        active:
          active === ''
            ? undefined
            : active === 'true',

        verified:
          verified === ''
            ? undefined
            : verified === 'true',

        featured:
          featured === ''
            ? undefined
            : featured === 'true',

        sponsored:
          sponsored === ''
            ? undefined
            : sponsored === 'true',

        emergencyAvailable:
          emergency === ''
            ? undefined
            : emergency === 'true',

        page,

        pageSize: 10,

        sortBy:
          'createdAt' as const,

        sortOrder:
          'desc' as const,
      }),
      [
        search,
        type,
        active,
        verified,
        featured,
        sponsored,
        emergency,
        page,
      ],
    );

  // ==========================================================
  // DATA
  // ==========================================================

  const {
    facilities,
    pagination,
    loading,
    error,
    reload,
  } =
    useHealthcareFacilities(
      params,
    );

  // ==========================================================
  // RESET
  // ==========================================================

  const resetFilters =
    () => {
      setSearch('');

      setType('');

      setActive('');

      setVerified('');

      setFeatured('');

      setSponsored('');

      setEmergency('');

      setPage(1);
    };

  // ==========================================================
  // ACTION HELPER
  // ==========================================================

  const performAction =
    async (
      action: (
        facility: HealthcareFacility,
      ) => Promise<unknown>,

      facility: HealthcareFacility,

      successMessage: string,
    ) => {
      try {
        setActionLoading(
          true,
        );

        await action(
          facility,
        );

        toast.success(
          successMessage,
        );

        await reload();
      } catch (error) {
        console.error(
          'Facility action failed:',
          error,
        );

        toast.error(
          error instanceof Error
            ? error.message
            : 'Unable to update facility.',
        );
      } finally {
        setActionLoading(
          false,
        );
      }
    };

  // ==========================================================
  // VIEW
  // ==========================================================

  const handleView =
    (
      facility: HealthcareFacility,
    ) => {
      router.push(
        `/healthcare/facilities/${facility.id}`,
      );
    };

  // ==========================================================
  // EDIT
  // ==========================================================

  const handleEdit =
    (
      facility: HealthcareFacility,
    ) => {
      router.push(
        `/healthcare/facilities/${facility.id}/edit`,
      );
    };

  // ==========================================================
  // STATUS
  // ==========================================================

  const handleToggleStatus =
    (
      facility: HealthcareFacility,
    ) => {
      void performAction(
        toggleHealthcareFacilityStatus,
        facility,
        facility.isActive
          ? 'Facility deactivated.'
          : 'Facility activated.',
      );
    };

  // ==========================================================
  // VERIFICATION
  // ==========================================================

  const handleToggleVerification =
    (
      facility: HealthcareFacility,
    ) => {
      void performAction(
        toggleHealthcareFacilityVerification,
        facility,
        facility.isVerified
          ? 'Facility verification removed.'
          : 'Facility verified.',
      );
    };

  // ==========================================================
  // FEATURED
  // ==========================================================

  const handleToggleFeatured =
    (
      facility: HealthcareFacility,
    ) => {
      void performAction(
        toggleHealthcareFacilityFeatured,
        facility,
        facility.isFeatured
          ? 'Facility removed from featured.'
          : 'Facility marked as featured.',
      );
    };

  // ==========================================================
  // SPONSORED
  // ==========================================================

  const handleToggleSponsored =
    (
      facility: HealthcareFacility,
    ) => {
      void performAction(
        toggleHealthcareFacilitySponsored,
        facility,
        facility.isSponsored
          ? 'Facility sponsorship removed.'
          : 'Facility marked as sponsored.',
      );
    };

  const handleDeleteRequest =
    (
      facility: HealthcareFacility,
    ) => {
      setFacilityToDelete(facility);
    };

  const handleDeleteConfirm =
    async () => {
      if (!facilityToDelete) {
        return;
      }

      try {
        setDeleting(true);
        await deleteHealthcareFacility(facilityToDelete.id);
        toast.success('Facility deleted.');
        setFacilityToDelete(null);
        await reload();
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : 'Unable to delete facility.',
        );
      } finally {
        setDeleting(false);
      }
    };

  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-[1600px]">

        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

              <Building2
                size={22}
              />

            </div>

            <div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Healthcare Facilities
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Create, view, edit, and delete hospitals, clinics, labs, and other types.
              </p>

            </div>

          </div>

          <div className="flex items-center gap-2">

            <button
              type="button"
              onClick={() =>
                void reload()
              }
              disabled={
                loading ||
                actionLoading
              }
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <RefreshCcw
                size={16}
                className={
                  loading
                    ? 'animate-spin'
                    : ''
                }
              />

              Refresh
            </button>

            <button
              type="button"
              onClick={() =>
                router.push(
                  '/healthcare/facilities/new',
                )
              }
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              <Plus
                size={17}
              />

              Add Facility
            </button>

          </div>

        </div>

        {!loading && !error && (
          <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Total</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {pagination.total}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs font-medium text-slate-500">On this page</p>
              <p className="mt-1 text-xl font-bold text-slate-900">
                {facilities.length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Active</p>
              <p className="mt-1 text-xl font-bold text-emerald-700">
                {facilities.filter((item) => item.isActive).length}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
              <p className="text-xs font-medium text-slate-500">Verified</p>
              <p className="mt-1 text-xl font-bold text-blue-700">
                {facilities.filter((item) => item.isVerified).length}
              </p>
            </div>
          </div>
        )}

        {/* ================================================== */}
        {/* FILTERS */}
        {/* ================================================== */}

        <div className="mb-5">

          <FacilityFilters
            search={search}
            type={type}
            types={types}
            active={active}
            verified={verified}
            featured={featured}
            sponsored={sponsored}
            emergency={emergency}
            onSearchChange={(value) => {
              setSearch(
                value,
              );

              setPage(1);
            }}
            onTypeChange={(value) => {
              setType(
                value,
              );

              setPage(1);
            }}
            onActiveChange={(value) => {
              setActive(
                value,
              );

              setPage(1);
            }}
            onVerifiedChange={(value) => {
              setVerified(
                value,
              );

              setPage(1);
            }}
            onFeaturedChange={(value) => {
              setFeatured(
                value,
              );

              setPage(1);
            }}
            onSponsoredChange={(value) => {
              setSponsored(
                value,
              );

              setPage(1);
            }}
            onEmergencyChange={(value) => {
              setEmergency(
                value,
              );

              setPage(1);
            }}
            onReset={
              resetFilters
            }
          />

        </div>

        {/* ================================================== */}
        {/* CONTENT */}
        {/* ================================================== */}

        {loading ? (
          <FacilityLoadingState />
        ) : error ? (
          <FacilityErrorState
            message={
              error
            }
            onRetry={() =>
              void reload()
            }
          />
        ) : facilities.length ===
          0 ? (
          <FacilityEmptyState
            onCreate={() =>
              router.push(
                '/healthcare/facilities/new',
              )
            }
          />
        ) : (
          <div>

            <FacilityTable
              facilities={
                facilities
              }
              loading={
                actionLoading
              }
              onView={
                handleView
              }
              onEdit={
                handleEdit
              }
              onToggleStatus={
                handleToggleStatus
              }
              onToggleVerification={
                handleToggleVerification
              }
              onToggleFeatured={
                handleToggleFeatured
              }
              onToggleSponsored={
                handleToggleSponsored
              }
              onDelete={
                handleDeleteRequest
              }
            />

            {/* ================================================== */}
            {/* PAGINATION */}
            {/* ================================================== */}

            <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-white">

              <FacilityPagination
                page={
                  pagination.page
                }
                pageSize={
                  pagination.pageSize
                }
                total={
                  pagination.total
                }
                totalPages={
                  pagination.totalPages
                }
                onPageChange={
                  setPage
                }
              />

            </div>

          </div>
        )}

        <FacilityDeleteDialog
          open={Boolean(facilityToDelete)}
          facilityName={facilityToDelete?.name ?? ''}
          deleting={deleting}
          onCancel={() => {
            if (!deleting) {
              setFacilityToDelete(null);
            }
          }}
          onConfirm={() => {
            void handleDeleteConfirm();
          }}
        />

      </div>

    </div>
  );
}