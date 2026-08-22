'use client';

import { TableSkeleton } from '@/components/common/skeleton';
import Link from 'next/link';

import {
  ArrowLeft,
  Plus,
} from 'lucide-react';

import {
  useParams,
} from 'next/navigation';

import {
  useState,
} from 'react';

import { useDialog } from '@/components/providers/dialog-provider';

import {
  useFacilityDepartments,
} from '@/features/healthcare-facilities/departments/hooks/use-facility-departments';

import {
  DepartmentTable,
} from '@/features/healthcare-facilities/departments/components/department-table';

import {
  DepartmentEmptyState,
} from '@/features/healthcare-facilities/departments/components/department-empty-state';

import {
  deactivateFacilityDepartment,
} from '@/features/healthcare-facilities/departments/services/facility-department-service';

export default function FacilityDepartmentsPage() {
  const { confirm } = useDialog();
  const params =
    useParams<{
      facilityId: string;
    }>();

  const facilityId =
    params.facilityId;

  const {
    departments,
    loading,
    error,
    reload,
  } =
    useFacilityDepartments(
      facilityId,
    );

  const [
    actionError,
    setActionError,
  ] = useState<
    string | null
  >(null);

  async function handleDelete(
    department: {
      id: string;
      name: string;
    },
  ) {
    const confirmed = await confirm({
      title: 'Disable department',
      description: `Disable "${department.name}"? Doctors assigned to this department will remain on the facility until you reassign them.`,
      confirmLabel: 'Disable',
      variant: 'warning',
    });

    if (!confirmed) {
      return;
    }

    try {
      setActionError(
        null,
      );

      await deactivateFacilityDepartment(
        facilityId,
        department.id,
      );

      await reload();
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : 'Unable to disable department.',
      );
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <Link
            href={`/healthcare/facilities/${facilityId}`}
            className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
          >
            <ArrowLeft className="h-4 w-4" />

            Back to Facility
          </Link>

          <h1 className="text-2xl font-bold text-gray-900">
            Departments
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Cardiology, Hematology, and other units live here.
            Assign multiple doctors to each department.
          </p>
        </div>

        <Link
          href={`/healthcare/facilities/${facilityId}/departments/new`}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
        >
          <Plus className="h-4 w-4" />

          Add Department
        </Link>
      </div>

      {actionError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {actionError}
        </div>
      )}

      {loading && <TableSkeleton />}

      {!loading &&
        error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-10 text-center">
            <p className="text-sm text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={() =>
                reload()
              }
              className="mt-4 rounded-lg border bg-white px-4 py-2 text-sm font-medium hover:bg-gray-50"
            >
              Try Again
            </button>
          </div>
        )}

      {!loading &&
        !error &&
        departments.length ===
          0 && (
          <DepartmentEmptyState
            facilityId={
              facilityId
            }
          />
        )}

      {!loading &&
        !error &&
        departments.length >
          0 && (
          <DepartmentTable
            facilityId={
              facilityId
            }
            departments={
              departments
            }
            onDelete={
              handleDelete
            }
          />
        )}
    </div>
  );
}