'use client';

import { FormSkeleton } from '@/components/common/skeleton';
import Link from 'next/link';

import {
  ArrowLeft,
} from 'lucide-react';

import {
  useParams,
} from 'next/navigation';

import {
  useEffect,
  useState,
} from 'react';

import {
  getFacilityDepartment,
} from '@/features/healthcare-facilities/departments/services/facility-department-service';

import {
  DepartmentForm,
} from '@/features/healthcare-facilities/departments/components/department-form';

import {
  DepartmentDoctorAssignment,
} from '@/features/healthcare-facilities/departments/components/department-doctor-assignment';

import type {
  FacilityDepartment,
} from '@/features/healthcare-facilities/departments/types/facility-department';

export default function EditDepartmentPage() {
  const params =
    useParams<{
      facilityId: string;
      departmentId: string;
    }>();

  const facilityId =
    params.facilityId;

  const departmentId =
    params.departmentId;

  const [
    department,
    setDepartment,
  ] =
    useState<
      FacilityDepartment | null
    >(null);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null);

  useEffect(() => {
    let cancelled = false;

    async function loadDepartment() {
      try {
        setLoading(
          true,
        );

        setError(null);

        const data =
          await getFacilityDepartment(
            facilityId,
            departmentId,
          );

        if (
          !cancelled
        ) {
          setDepartment(
            data,
          );
        }
      } catch (error) {
        if (
          !cancelled
        ) {
          setError(
            error instanceof Error
              ? error.message
              : 'Unable to load department.',
          );
        }
      } finally {
        if (
          !cancelled
        ) {
          setLoading(
            false,
          );
        }
      }
    }

    void loadDepartment();

    return () => {
      cancelled = true;
    };
  }, [
    facilityId,
    departmentId,
  ]);

  return (
    <div className="space-y-6 p-6">
      <div>
        <Link
          href={`/healthcare/facilities/${facilityId}/departments`}
          className="mb-3 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
        >
          <ArrowLeft className="h-4 w-4" />

          Back to Departments
        </Link>

        <h1 className="text-2xl font-bold text-gray-900">
          Edit Department
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Manage department information and
          assigned doctors.
        </p>
      </div>

      {loading && <FormSkeleton />}

      {!loading &&
        error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error}
          </div>
        )}

      {!loading &&
        !error &&
        department && (
          <>
            <DepartmentForm
              facilityId={
                facilityId
              }
              department={
                department
              }
            />

            <DepartmentDoctorAssignment
              facilityId={
                facilityId
              }
              departmentId={
                departmentId
              }
              initialDoctorIds={
                department.doctorIds ??
                []
              }
            />
          </>
        )}
    </div>
  );
}