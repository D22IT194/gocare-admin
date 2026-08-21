'use client';

import {
  Building2,
  Loader2,
  Trash2,
  UserRound,
} from 'lucide-react';

import {
  useState,
} from 'react';

import {
  toast,
} from 'sonner';

import { ListSkeleton } from '@/components/common/skeleton';

import { useDialog } from '@/components/providers/dialog-provider';

import {
  useFacilityDoctors,
} from '../hooks/use-facility-doctors';

import {
  useFacilityDepartments,
} from '../departments/hooks/use-facility-departments';

import {
  removeDoctorFromFacility,
} from '../services/facility-doctor-service';

import {
  FacilityDoctorActions,
} from './facility-doctor-actions';

import {
  FacilityDoctorPicker,
} from './facility-doctor-picker';

type Department = {
  id: string;
  name: string;
};

type Props = {
  facilityId?: string;

  facility?: {
    id: string;
    departments?: Department[];
  };

  departments?: Department[];

  onChanged?: () => void;
};

export function FacilityDoctors({
  facilityId,
  facility,
  departments = [],
  onChanged,
}: Props) {
  const { confirm } = useDialog();
  const resolvedFacilityId =
    facilityId ??
    facility?.id ??
    '';

  const resolvedDepartments =
    departments.length > 0
      ? departments
      : facility?.departments ?? [];

  const {
    doctors,
    loading,
    error,
    reload,
  } =
    useFacilityDoctors(
      resolvedFacilityId,
    );

  const {
    departments: loadedDepartments,
  } =
    useFacilityDepartments(
      resolvedFacilityId,
    );

  const pickerDepartments =
    resolvedDepartments.length > 0
      ? resolvedDepartments
      : loadedDepartments.map(
          (department) => ({
            id: department.id,
            name: department.name,
          }),
        );

  const [
    pickerOpen,
    setPickerOpen,
  ] = useState(false);

  const [
    removingId,
    setRemovingId,
  ] = useState<
    string | null
  >(null);

  async function removeDoctor(
    assignmentId: string,
    doctorName: string,
  ) {
    const confirmed = await confirm({
      title: 'Remove doctor',
      description: `Remove ${doctorName} from this facility? Their assignment at this location will be cleared.`,
      confirmLabel: 'Remove',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    try {
      setRemovingId(
        assignmentId,
      );

      await removeDoctorFromFacility(
        resolvedFacilityId,
        assignmentId,
      );

      toast.success(
        'Doctor removed from facility.',
      );

      await reload();
      onChanged?.();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to remove doctor.',
      );
    } finally {
      setRemovingId(
        null,
      );
    }
  }

  if (loading) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <ListSkeleton rows={4} />
      </section>
    );
  }

  return (
    <>
      <section className="rounded-2xl border border-slate-200 bg-white">
        {/* HEADER */}

        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <UserRound
                  size={18}
                />
              </div>

              <h2 className="text-base font-bold text-slate-900">
                Facility Doctors
              </h2>
            </div>

            <p className="mt-1 text-sm text-slate-500">
              Doctors currently associated with this facility.
            </p>
          </div>

          <FacilityDoctorActions
            loading={loading}
            onRefresh={() =>
              void reload()
            }
            onAdd={() =>
              setPickerOpen(true)
            }
          />
        </div>

        {/* ERROR */}

        {error && (
          <div className="m-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <p className="text-sm font-medium text-red-700">
              {error}
            </p>

            <button
              type="button"
              onClick={() =>
                void reload()
              }
              className="mt-2 text-sm font-semibold text-red-800 underline"
            >
              Try again
            </button>
          </div>
        )}

        {/* EMPTY */}

        {!error &&
          doctors.length ===
            0 && (
            <div className="p-10 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                <UserRound
                  size={26}
                />
              </div>

              <h3 className="mt-4 text-sm font-bold text-slate-900">
                No doctors assigned
              </h3>

              <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
                Assign an existing doctor from your doctor directory to this facility.
              </p>

              <button
                type="button"
                onClick={() =>
                  setPickerOpen(true)
                }
                className="mt-5 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Assign First Doctor
              </button>
            </div>
          )}

        {/* TABLE */}

        {!error &&
          doctors.length >
            0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Doctor
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Department
                    </th>

                    <th className="px-5 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Status
                    </th>

                    <th className="px-5 py-3 text-right text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Action
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {doctors.map(
                    (doctor) => (
                      <tr
                        key={
                          doctor.assignmentId
                        }
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
                      >
                        {/* DOCTOR */}

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-slate-100">
                              {doctor.doctorImageUrl ? (
                                <img
                                  src={
                                    doctor.doctorImageUrl
                                  }
                                  alt={
                                    doctor.doctorName
                                  }
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                <div className="flex h-full w-full items-center justify-center text-sm font-bold text-slate-500">
                                  {doctor.doctorName
                                    .charAt(
                                      0,
                                    )
                                    .toUpperCase()}
                                </div>
                              )}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900">
                                {
                                  doctor.doctorName
                                }
                              </p>

                              <p className="mt-0.5 text-xs text-slate-500">
                                Doctor ID:{' '}
                                {
                                  doctor.doctorId
                                }
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* DEPARTMENT */}

                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2 text-sm text-slate-700">
                            <Building2
                              size={15}
                              className="text-slate-400"
                            />

                            {doctor.departmentName ||
                              'No department'}
                          </div>
                        </td>

                        {/* STATUS */}

                        <td className="px-5 py-4">
                          {doctor.isActive ? (
                            <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-600">
                              Inactive
                            </span>
                          )}
                        </td>

                        {/* ACTION */}

                        <td className="px-5 py-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              void removeDoctor(
                                doctor.assignmentId,
                                doctor.doctorName,
                              )
                            }
                            disabled={
                              removingId ===
                              doctor.assignmentId
                            }
                            className="inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {removingId ===
                            doctor.assignmentId ? (
                              <Loader2
                                size={16}
                                className="animate-spin"
                              />
                            ) : (
                              <Trash2
                                size={16}
                              />
                            )}

                            Remove
                          </button>
                        </td>
                      </tr>
                    ),
                  )}
                </tbody>
              </table>
            </div>
          )}
      </section>

      <FacilityDoctorPicker
        facilityId={
          resolvedFacilityId
        }
        open={
          pickerOpen
        }
        departments={
          pickerDepartments
        }
        onClose={() =>
          setPickerOpen(false)
        }
        onSuccess={() => {
          setPickerOpen(false);

          void reload();
          onChanged?.();

          toast.success(
            'Doctor assigned successfully.',
          );
        }}
      />
    </>
  );
}