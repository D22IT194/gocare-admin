'use client';

import { ArrowLeft, Stethoscope } from 'lucide-react';

import { useParams, useRouter } from 'next/navigation';

import { useEffect, useState } from 'react';

import { toast } from 'sonner';

import { FormSkeleton } from '@/components/common/skeleton';
import { SpecialityForm } from '@/features/doctors/specialities/components/speciality-form';

import {
  getDoctorSpeciality,
  updateDoctorSpeciality,
} from '@/features/doctors/services/speciality-service';

import type {
  DoctorSpeciality,
  DoctorSpecialityInput,
} from '@/features/doctors/specialities/types/speciality';

export default function EditDoctorSpecialityPage() {
  const router = useRouter();
  const params = useParams<{ specialityId: string }>();
  const specialityId = params.specialityId;

  const [speciality, setSpeciality] = useState<DoctorSpeciality | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        setLoading(true);
        setError(null);

        const data = await getDoctorSpeciality(specialityId);

        if (mounted) {
          setSpeciality(data);
        }
      } catch (loadError) {
        if (mounted) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : 'Unable to load speciality.',
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      mounted = false;
    };
  }, [specialityId]);

  async function handleSubmit(data: DoctorSpecialityInput) {
    setSaving(true);

    try {
      await updateDoctorSpeciality(specialityId, data);
      toast.success('Speciality updated.');
      router.push('/doctors/specialities');
      router.refresh();
    } catch (saveError) {
      toast.error(
        saveError instanceof Error
          ? saveError.message
          : 'Unable to update speciality.',
      );
      throw saveError;
    } finally {
      setSaving(false);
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
                Edit speciality
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                {speciality?.name
                  ? `Update ${speciality.name} and its visibility.`
                  : 'Update speciality information and visibility.'}
              </p>
            </div>
          </div>
        </div>

        {loading && (
          <FormSkeleton />
        )}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <p className="text-sm font-medium text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => router.push('/doctors/specialities')}
              className="mt-4 inline-flex h-10 items-center rounded-lg bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700"
            >
              Back to specialities
            </button>
          </div>
        )}

        {!loading && !error && speciality && (
          <SpecialityForm
            mode="edit"
            initialData={speciality}
            onSubmit={handleSubmit}
            loading={saving}
          />
        )}
      </div>
    </div>
  );
}
