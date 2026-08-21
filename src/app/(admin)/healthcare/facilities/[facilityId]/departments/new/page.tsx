'use client';

import Link from 'next/link';

import {
  ArrowLeft,
} from 'lucide-react';

import {
  useParams,
} from 'next/navigation';

import {
  DepartmentForm,
} from '@/features/healthcare-facilities/departments/components/department-form';

export default function NewDepartmentPage() {
  const params =
    useParams<{
      facilityId: string;
    }>();

  const facilityId =
    params.facilityId;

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
          Add Department
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Create a new department for this
          facility, such as Cardiology.
        </p>
      </div>

      <DepartmentForm
        facilityId={
          facilityId
        }
      />
    </div>
  );
}