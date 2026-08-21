'use client';

import { ArrowLeft, Stethoscope } from 'lucide-react';

import { useRouter } from 'next/navigation';

import { useState } from 'react';

import { toast } from 'sonner';

import { SpecialityForm } from '@/features/doctors/specialities/components/speciality-form';

import { createDoctorSpeciality } from '@/features/doctors/services/speciality-service';

import type { DoctorSpecialityInput } from '@/features/doctors/specialities/types/speciality';

export default function NewDoctorSpecialityPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(data: DoctorSpecialityInput) {
    setLoading(true);

    try {
      await createDoctorSpeciality(data);
      toast.success('Speciality created.');
      router.push('/doctors/specialities');
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to create speciality.',
      );
      throw error;
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <button
            type="button"
            onClick={() => router.push('/doctors/specialities')}
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
          >
            <ArrowLeft size={17} />
            Back to specialities
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Stethoscope size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Add speciality
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Create a speciality doctors can be assigned to.
              </p>
            </div>
          </div>
        </div>

        <SpecialityForm
          mode="create"
          onSubmit={handleSubmit}
          loading={loading}
        />
      </div>
    </div>
  );
}
