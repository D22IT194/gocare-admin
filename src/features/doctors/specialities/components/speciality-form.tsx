'use client';

import {
  ArrowLeft,
  Loader2,
  Save,
} from 'lucide-react';

import { useEffect, useState } from 'react';

import { useRouter } from 'next/navigation';

import { doctorSpecialitySchema } from '../schemas/speciality-schema';

import type {
  DoctorSpeciality,
  DoctorSpecialityInput,
} from '../types/speciality';

type Props = {
  mode: 'create' | 'edit';
  initialData?: DoctorSpeciality;
  onSubmit: (data: DoctorSpecialityInput) => Promise<void>;
  loading?: boolean;
};

type FormErrors = {
  name?: string;
  icon?: string;
  sortOrder?: string;
};

export function SpecialityForm({
  mode,
  initialData,
  onSubmit,
  loading = false,
}: Props) {
  const router = useRouter();

  const [name, setName] = useState(initialData?.name ?? '');
  const [icon, setIcon] = useState(
    initialData?.icon ?? 'medical_services',
  );
  const [sortOrder, setSortOrder] = useState(
    String(initialData?.sortOrder ?? 0),
  );
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    setName(initialData?.name ?? '');
    setIcon(initialData?.icon ?? 'medical_services');
    setSortOrder(String(initialData?.sortOrder ?? 0));
    setIsActive(initialData?.isActive ?? true);
  }, [initialData]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setSubmitError(null);

    const result = doctorSpecialitySchema.safeParse({
      name,
      icon,
      sortOrder: Number(sortOrder),
      isActive,
    });

    if (!result.success) {
      const flattened = result.error.flatten().fieldErrors;

      setErrors({
        name: flattened.name?.[0],
        icon: flattened.icon?.[0],
        sortOrder: flattened.sortOrder?.[0],
      });

      return;
    }

    try {
      await onSubmit({
        name: result.data.name,
        icon: result.data.icon,
        sortOrder: result.data.sortOrder,
        isActive: result.data.isActive,
      });
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Unable to save speciality.',
      );
    }
  }

  const inputClass = (hasError?: string) =>
    `h-11 w-full rounded-xl border bg-white px-3.5 text-sm outline-none transition ${
      hasError
        ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
        : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
    } disabled:cursor-not-allowed disabled:bg-slate-50`;

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-4 sm:px-6">
          <h2 className="text-base font-semibold text-slate-900">
            Speciality details
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            This name appears on doctor profiles and in filters.
          </p>
        </div>

        <div className="grid gap-5 p-5 sm:p-6 md:grid-cols-2">
          <div className="md:col-span-2">
            <label
              htmlFor="speciality-name"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Speciality name
              <span className="ml-1 text-red-500">*</span>
            </label>
            <input
              id="speciality-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Cardiologist"
              disabled={loading}
              className={inputClass(errors.name)}
            />
            {errors.name && (
              <p className="mt-1.5 text-xs text-red-600">{errors.name}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="speciality-icon"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Icon name
              <span className="ml-1 text-red-500">*</span>
            </label>
            <input
              id="speciality-icon"
              type="text"
              value={icon}
              onChange={(event) => setIcon(event.target.value)}
              placeholder="medical_services"
              disabled={loading}
              className={inputClass(errors.icon)}
            />
            {errors.icon ? (
              <p className="mt-1.5 text-xs text-red-600">{errors.icon}</p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-400">
                Material icon key used in the mobile app, e.g. medical_services.
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="speciality-sort-order"
              className="mb-2 block text-sm font-semibold text-slate-700"
            >
              Sort order
              <span className="ml-1 text-red-500">*</span>
            </label>
            <input
              id="speciality-sort-order"
              type="number"
              min={0}
              value={sortOrder}
              onChange={(event) => setSortOrder(event.target.value)}
              disabled={loading}
              className={inputClass(errors.sortOrder)}
            />
            {errors.sortOrder ? (
              <p className="mt-1.5 text-xs text-red-600">{errors.sortOrder}</p>
            ) : (
              <p className="mt-1.5 text-xs text-slate-400">
                Lower numbers appear first in lists.
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 bg-slate-50/80 px-5 py-4 sm:px-6">
          <h2 className="text-base font-semibold text-slate-900">Visibility</h2>
          <p className="mt-1 text-sm text-slate-500">
            Inactive specialities stay in the admin list but cannot be assigned
            to new doctors.
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <button
            type="button"
            disabled={loading}
            onClick={() => setIsActive((value) => !value)}
            className={`flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-4 text-left transition disabled:opacity-50 ${
              isActive
                ? 'border-emerald-200 bg-emerald-50'
                : 'border-slate-200 bg-slate-50'
            }`}
          >
            <div>
              <p className="text-sm font-semibold text-slate-800">
                {isActive ? 'Active' : 'Inactive'}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {isActive
                  ? 'This speciality can be assigned to doctors.'
                  : 'This speciality is hidden from assignment lists.'}
              </p>
            </div>

            <span
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                isActive ? 'bg-emerald-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition ${
                  isActive ? 'left-5.5' : 'left-0.5'
                }`}
                style={{ left: isActive ? '1.375rem' : '0.125rem' }}
              />
            </span>
          </button>
        </div>
      </div>

      {submitError && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {submitError}
        </div>
      )}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push('/doctors/specialities')}
          disabled={loading}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <ArrowLeft size={16} />
          Cancel
        </button>

        <button
          type="submit"
          disabled={loading}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={16} />
              {mode === 'create' ? 'Create speciality' : 'Save changes'}
            </>
          )}
        </button>
      </div>
    </form>
  );
}
