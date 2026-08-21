'use client';

import Link from 'next/link';

import { ListSkeleton } from '@/components/common/skeleton';

import {
  Building2,
  Users,
} from 'lucide-react';

import {
  useFacilityDepartments,
} from '../departments/hooks/use-facility-departments';

import type {
  HealthcareFacility,
} from '../types/healthcare-facility';

export function FacilityDepartments({
  facility,
}: {
  facility: HealthcareFacility;
}) {
  const {
    departments,
    loading,
  } =
    useFacilityDepartments(
      facility.id,
    );

  const items =
    departments.length > 0
      ? departments
      : facility.departments ?? [];

  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 px-5 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Building2
              size={19}
              className="text-blue-600"
            />

            <div>
              <h2 className="font-semibold text-slate-900">
                Departments
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                Cardiology, Hematology, and other units, with doctors assigned to each.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
              {items.length}
            </span>

            <Link
              href={`/healthcare/facilities/${facility.id}/departments`}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Manage
            </Link>
          </div>
        </div>
      </div>

      <div className="p-5">
        {loading && items.length === 0 ? (
          <ListSkeleton rows={3} />
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-200 p-8 text-center">
            <Building2
              size={30}
              className="mx-auto text-slate-300"
            />

            <p className="mt-3 text-sm font-semibold text-slate-700">
              No departments added
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Create a department, then assign doctors to it.
            </p>

            <Link
              href={`/healthcare/facilities/${facility.id}/departments/new`}
              className="mt-4 inline-flex rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
            >
              Add Department
            </Link>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {items.map((department) => (
              <Link
                key={department.id}
                href={`/healthcare/facilities/${facility.id}/departments/${department.id}/edit`}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                      {department.name}
                    </h3>

                    {department.description && (
                      <p className="mt-1 text-xs leading-5 text-slate-500">
                        {department.description}
                      </p>
                    )}
                  </div>

                  <span
                    className={`rounded-full px-2 py-1 text-[11px] font-semibold ${
                      department.isActive
                        ? 'bg-green-50 text-green-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {department.isActive
                      ? 'Active'
                      : 'Inactive'}
                  </span>
                </div>

                <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
                  <Users size={14} />

                  {(department.doctorIds ?? []).length}{' '}
                  doctors
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
