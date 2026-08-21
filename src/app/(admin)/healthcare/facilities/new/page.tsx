'use client';

import {
  ArrowLeft,
  Building2,
} from 'lucide-react';

import {
  useRouter,
} from 'next/navigation';

import {
  toast,
} from 'sonner';

import {
  FacilityForm,
} from '@/features/healthcare-facilities/components/facility-form';

import type {
  HealthcareFacility,
} from '@/features/healthcare-facilities/types/healthcare-facility';

// ============================================================
// PAGE
// ============================================================

export default function NewHealthcareFacilityPage() {
  const router =
    useRouter();

  return (
    <div className="p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-5xl">

        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="mb-6">

          <button
            type="button"
            onClick={() =>
              router.push(
                '/healthcare/facilities',
              )
            }
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft
              size={17}
            />

            Back to Facilities
          </button>

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

              <Building2
                size={22}
              />

            </div>

            <div>

              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Add Healthcare Facility
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Create a hospital, clinic, lab, or any type you define.
              </p>

            </div>

          </div>

        </div>

        {/* ================================================== */}
        {/* FORM */}
        {/* ================================================== */}

        <FacilityForm
          mode="create"
          onSuccess={(
            facility: HealthcareFacility,
          ) => {
            toast.success(
              'Facility created successfully.',
            );

            router.push(
              `/healthcare/facilities/${facility.id}`,
            );

            router.refresh();
          }}
          onCancel={() =>
            router.push(
              '/healthcare/facilities',
            )
          }
        />

      </div>

    </div>
  );
}