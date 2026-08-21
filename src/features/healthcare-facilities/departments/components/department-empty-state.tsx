import Link from 'next/link';

import {
  Plus,
  Building2,
} from 'lucide-react';

type DepartmentEmptyStateProps = {
  facilityId: string;
};

export function DepartmentEmptyState({
  facilityId,
}: DepartmentEmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed bg-white px-6 py-14 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
        <Building2 className="h-6 w-6 text-gray-500" />
      </div>

      <h3 className="text-lg font-semibold text-gray-900">
        No departments found
      </h3>

      <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
        Create the first department for this
        healthcare facility.
      </p>

      <Link
        href={`/healthcare/facilities/${facilityId}/departments/new`}
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-medium text-white hover:bg-gray-800"
      >
        <Plus className="h-4 w-4" />

        Add Department
      </Link>
    </div>
  );
}