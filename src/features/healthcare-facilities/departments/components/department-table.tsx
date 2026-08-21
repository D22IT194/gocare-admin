'use client';

import Link from 'next/link';

import {
  Pencil,
  Trash2,
  Users,
} from 'lucide-react';

import type {
  FacilityDepartment,
} from '../types/facility-department';

type DepartmentTableProps = {
  facilityId: string;

  departments: FacilityDepartment[];

  onDelete: (
    department: FacilityDepartment,
  ) => void;
};

export function DepartmentTable({
  facilityId,
  departments,
  onDelete,
}: DepartmentTableProps) {
  if (departments.length === 0) {
    return null;
  }

  return (
    <div className="overflow-hidden rounded-xl border bg-white">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="border-b bg-gray-50">
            <tr>
              <th className="px-5 py-4 text-left font-semibold">
                Department
              </th>

              <th className="px-5 py-4 text-left font-semibold">
                Description
              </th>

              <th className="px-5 py-4 text-left font-semibold">
                Doctors
              </th>

              <th className="px-5 py-4 text-left font-semibold">
                Status
              </th>

              <th className="px-5 py-4 text-right font-semibold">
                Actions
              </th>
            </tr>
          </thead>

          <tbody className="divide-y">
            {departments.map(
              (department) => (
                <tr
                  key={department.id}
                  className="transition hover:bg-gray-50"
                >
                  <td className="px-5 py-4">
                    <div className="font-medium text-gray-900">
                      {department.name}
                    </div>
                  </td>

                  <td className="max-w-[300px] px-5 py-4">
                    <p className="truncate text-gray-600">
                      {department.description ||
                        'No description'}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <div className="inline-flex items-center gap-2">
                      <Users className="h-4 w-4 text-gray-500" />

                      <span>
                        {
                          department
                            .doctorIds
                            ?.length ?? 0
                        }
                      </span>
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={
                        department.isActive
                          ? 'inline-flex rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700'
                          : 'inline-flex rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600'
                      }
                    >
                      {department.isActive
                        ? 'Active'
                        : 'Inactive'}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex justify-end gap-2">
                      <Link
                        href={`/healthcare/facilities/${facilityId}/departments/${department.id}/edit`}
                        className="inline-flex items-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-gray-50"
                      >
                        <Pencil className="h-4 w-4" />

                        Edit
                      </Link>

                      <button
                        type="button"
                        onClick={() =>
                          onDelete(
                            department,
                          )
                        }
                        className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />

                        Disable
                      </button>
                    </div>
                  </td>
                </tr>
              ),
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}