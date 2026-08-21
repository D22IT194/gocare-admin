'use client';

import {
  Loader2,
} from 'lucide-react';

import {
  useEffect,
  useState,
} from 'react';

import {
  createFacilitySpeciality,
  updateFacilitySpeciality,
} from '../services/facility-speciality-service';

import type {
  FacilitySpeciality,
} from '../types/facility-speciality';

type SpecialityOption = {
  id: string;
  name: string;
};

type Props = {
  facilityId: string;

  specialities: SpecialityOption[];

  speciality?: FacilitySpeciality | null;

  onSuccess: () => void;

  onCancel: () => void;
};

export function FacilitySpecialityForm({
  facilityId,
  specialities,
  speciality,
  onSuccess,
  onCancel,
}: Props) {
  const editing =
    Boolean(
      speciality,
    );

  const [
    specialityId,
    setSpecialityId,
  ] = useState(
    speciality?.specialityId ??
      '',
  );

  const [
    isActive,
    setIsActive,
  ] = useState(
    speciality?.isActive ??
      true,
  );

  const [
    saving,
    setSaving,
  ] = useState(false);

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null);

  useEffect(() => {
    setSpecialityId(
      speciality?.specialityId ??
        '',
    );

    setIsActive(
      speciality?.isActive ??
        true,
    );
  }, [
    speciality,
  ]);

  async function submit(
    event: React.FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (!specialityId) {
      setError(
        'Please select a speciality.',
      );

      return;
    }

    try {
      setSaving(
        true,
      );

      setError(null);

      if (editing) {
        await updateFacilitySpeciality(
          facilityId,
          speciality!.id,
          {
            specialityId,
            isActive,
          },
        );
      } else {
        await createFacilitySpeciality(
          facilityId,
          {
            specialityId,
            isActive,
          },
        );
      }

      onSuccess();
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to save speciality.',
      );
    } finally {
      setSaving(
        false,
      );
    }
  }

  return (
    <form
      onSubmit={
        submit
      }
      className="space-y-5 rounded-xl border bg-white p-6"
    >
      <div>
        <h2 className="text-lg font-semibold text-slate-900">
          {editing
            ? 'Edit Facility Speciality'
            : 'Add Facility Speciality'}
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Connect a global doctor speciality
          with this facility.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div>
        <label className="mb-2 block text-sm font-medium text-slate-700">
          Speciality
        </label>

        <select
          value={
            specialityId
          }
          onChange={(event) =>
            setSpecialityId(
              event.target
                .value,
            )
          }
          className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-slate-900"
        >
          <option value="">
            Select speciality
          </option>

          {specialities.map(
            (
              item,
            ) => (
              <option
                key={
                  item.id
                }
                value={
                  item.id
                }
              >
                {
                  item.name
                }
              </option>
            ),
          )}
        </select>
      </div>

      <label className="flex items-center gap-3">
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
          className="h-4 w-4 rounded border-slate-300"
        />

        <span className="text-sm font-medium text-slate-700">
          Active speciality
        </span>
      </label>

      <div className="flex justify-end gap-3 border-t pt-5">
        <button
          type="button"
          onClick={
            onCancel
          }
          disabled={
            saving
          }
          className="rounded-lg border px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            saving
          }
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {saving && (
            <Loader2 className="h-4 w-4 animate-spin" />
          )}

          {saving
            ? 'Saving...'
            : editing
              ? 'Update Speciality'
              : 'Add Speciality'}
        </button>
      </div>
    </form>
  );
}