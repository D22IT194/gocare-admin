'use client';

import {
  useEffect,
  useState,
} from 'react';

import {
  useRouter,
} from 'next/navigation';

import {
  createFacilityDepartment,
  updateFacilityDepartment,
} from '../services/facility-department-service';

import type {
  FacilityDepartment,
} from '../types/facility-department';

type DepartmentFormProps = {
  facilityId: string;

  department?: FacilityDepartment;
};

export function DepartmentForm({
  facilityId,
  department,
}: DepartmentFormProps) {
  const router =
    useRouter();

  const isEdit =
    Boolean(department);

  const [
    name,
    setName,
  ] = useState(
    department?.name ?? '',
  );

  const [
    description,
    setDescription,
  ] = useState(
    department?.description ?? '',
  );

  const [
    isActive,
    setIsActive,
  ] = useState(
    department?.isActive ?? true,
  );

  const [
    loading,
    setLoading,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  useEffect(() => {
    if (!department) {
      return;
    }

    setName(
      department.name,
    );

    setDescription(
      department.description ?? '',
    );

    setIsActive(
      department.isActive,
    );
  }, [
    department,
  ]);

  async function handleSubmit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    const trimmedName =
      name.trim();

    if (
      trimmedName.length <
      2
    ) {
      setError(
        'Department name must be at least 2 characters.',
      );

      return;
    }

    try {
      setLoading(
        true,
      );

      setError(
        null,
      );

      if (department) {
        await updateFacilityDepartment(
          facilityId,
          department.id,
          {
            name: trimmedName,

            description:
              description.trim(),

            isActive,
          },
        );
      } else {
        await createFacilityDepartment(
          facilityId,
          {
            name: trimmedName,

            description:
              description.trim(),

            doctorIds: [],

            isActive,
          },
        );
      }

      router.push(
        `/healthcare/facilities/${facilityId}/departments`,
      );

      router.refresh();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to save department.',
      );
    } finally {
      setLoading(
        false,
      );
    }
  }

  return (
    <form
      onSubmit={
        handleSubmit
      }
      className="space-y-6"
    >
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="rounded-xl border bg-white p-6">
        <div className="space-y-5">
          <div>
            <label
              htmlFor="department-name"
              className="mb-2 block text-sm font-medium text-gray-900"
            >
              Department Name
            </label>

            <input
              id="department-name"
              type="text"
              value={name}
              onChange={(event) =>
                setName(
                  event.target.value,
                )
              }
              placeholder="e.g. Cardiology"
              disabled={
                loading
              }
              className="w-full rounded-lg border px-4 py-2.5 outline-none transition focus:border-gray-900"
            />
          </div>

          <div>
            <label
              htmlFor="department-description"
              className="mb-2 block text-sm font-medium text-gray-900"
            >
              Description
            </label>

            <textarea
              id="department-description"
              value={
                description
              }
              onChange={(event) =>
                setDescription(
                  event.target.value,
                )
              }
              placeholder="Describe this department..."
              rows={5}
              disabled={
                loading
              }
              className="w-full resize-none rounded-lg border px-4 py-2.5 outline-none transition focus:border-gray-900"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={
                isActive
              }
              onChange={(event) =>
                setIsActive(
                  event.target
                    .checked,
                )
              }
              disabled={
                loading
              }
              className="h-4 w-4 rounded"
            />

            <span className="text-sm font-medium text-gray-900">
              Active department
            </span>
          </label>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() =>
            router.back()
          }
          disabled={
            loading
          }
          className="rounded-lg border px-5 py-2.5 text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            loading
          }
          className="rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading
            ? 'Saving...'
            : isEdit
              ? 'Update Department'
              : 'Create Department'}
        </button>
      </div>
    </form>
  );
}