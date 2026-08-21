'use client';

import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  Search,
  Users,
  Check,
  Loader2,
} from 'lucide-react';

import { ListSkeleton } from '@/components/common/skeleton';

import {
  getDoctors,
} from '@/features/doctors/services/doctor-service';

import {
  updateDepartmentDoctors,
} from '../services/facility-department-service';

type DoctorRecord = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  speciality?: string;
  specialization?: string;
  isActive?: boolean;
  status?: string;
};

type DepartmentDoctorAssignmentProps = {
  facilityId: string;
  departmentId: string;
  initialDoctorIds?: string[];
  onSaved?: (doctorIds: string[]) => void;
};

function extractArray(
  value: unknown,
): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }

  if (
    value &&
    typeof value === 'object'
  ) {
    const object =
      value as Record<
        string,
        unknown
      >;

    if (
      Array.isArray(
        object.data,
      )
    ) {
      return object.data;
    }

    if (
      Array.isArray(
        object.doctors,
      )
    ) {
      return object.doctors;
    }

    if (
      Array.isArray(
        object.results,
      )
    ) {
      return object.results;
    }

    if (
      Array.isArray(
        object.items,
      )
    ) {
      return object.items;
    }
  }

  return [];
}

function normalizeDoctor(
  value: unknown,
): DoctorRecord | null {
  if (
    !value ||
    typeof value !== 'object'
  ) {
    return null;
  }

  const item =
    value as Record<
      string,
      unknown
    >;

  const id =
    String(
      item.id ??
        item.uid ??
        item.doctorId ??
        '',
    );

  if (!id) {
    return null;
  }

  const firstName =
    typeof item.firstName ===
    'string'
      ? item.firstName
      : '';

  const lastName =
    typeof item.lastName ===
    'string'
      ? item.lastName
      : '';

  const fullName =
    typeof item.name ===
    'string'
      ? item.name
      : `${firstName} ${lastName}`.trim();

  return {
    id,

    name:
      fullName ||
      'Unnamed Doctor',

    email:
      typeof item.email ===
      'string'
        ? item.email
        : undefined,

    phone:
      typeof item.phone ===
      'string'
        ? item.phone
        : undefined,

    speciality:
      typeof item.speciality ===
      'string'
        ? item.speciality
        : undefined,

    specialization:
      typeof item.specialization ===
      'string'
        ? item.specialization
        : undefined,

    isActive:
      typeof item.isActive ===
      'boolean'
        ? item.isActive
        : undefined,

    status:
      typeof item.status ===
      'string'
        ? item.status
        : undefined,
  };
}

export function DepartmentDoctorAssignment({
  facilityId,
  departmentId,
  initialDoctorIds = [],
  onSaved,
}: DepartmentDoctorAssignmentProps) {
  const [
    doctors,
    setDoctors,
  ] = useState<
    DoctorRecord[]
  >([]);

  const [
    selectedDoctorIds,
    setSelectedDoctorIds,
  ] = useState<
    string[]
  >(initialDoctorIds);

  const [
    search,
    setSearch,
  ] = useState('');

  const [
    loading,
    setLoading,
  ] = useState(true);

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

  const [
    success,
    setSuccess,
  ] = useState<
    string | null
  >(null);

  useEffect(() => {
    setSelectedDoctorIds(
      initialDoctorIds,
    );
  }, [
    initialDoctorIds,
  ]);

  useEffect(() => {
    let cancelled = false;

    async function loadDoctors() {
      try {
        setLoading(true);
        setError(null);

        const result =
          await getDoctors({
            page: 1,
            pageSize: 100,
          });

        const rawDoctors =
          extractArray(
            result.data,
          );

        const normalized =
          rawDoctors
            .map(
              normalizeDoctor,
            )
            .filter(
              (
                doctor,
              ): doctor is DoctorRecord =>
                Boolean(
                  doctor,
                ),
            );

        if (!cancelled) {
          setDoctors(
            normalized,
          );
        }
      } catch (error) {
        if (
          !cancelled
        ) {
          setError(
            error instanceof Error
              ? error.message
              : 'Unable to load doctors.',
          );
        }
      } finally {
        if (
          !cancelled
        ) {
          setLoading(
            false,
          );
        }
      }
    }

    void loadDoctors();

    return () => {
      cancelled = true;
    };
  }, []);

  const filteredDoctors =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      if (!query) {
        return doctors;
      }

      return doctors.filter(
        (doctor) => {
          const searchable =
            [
              doctor.name,
              doctor.email,
              doctor.phone,
              doctor.speciality,
              doctor.specialization,
            ]
              .filter(
                Boolean,
              )
              .join(' ')
              .toLowerCase();

          return searchable.includes(
            query,
          );
        },
      );
    }, [
      doctors,
      search,
    ]);

  function toggleDoctor(
    doctorId: string,
  ) {
    setSuccess(null);

    setSelectedDoctorIds(
      (current) =>
        current.includes(
          doctorId,
        )
          ? current.filter(
              (id) =>
                id !==
                doctorId,
            )
          : [
              ...current,
              doctorId,
            ],
    );
  }

  function selectAllVisible() {
    const visibleIds =
      filteredDoctors.map(
        (doctor) =>
          doctor.id,
      );

    setSelectedDoctorIds(
      (current) => {
        const merged =
          new Set(
            current,
          );

        visibleIds.forEach(
          (id) =>
            merged.add(id),
        );

        return Array.from(
          merged,
        );
      },
    );
  }

  function clearVisible() {
    const visibleIds =
      new Set(
        filteredDoctors.map(
          (doctor) =>
            doctor.id,
        ),
      );

    setSelectedDoctorIds(
      (current) =>
        current.filter(
          (id) =>
            !visibleIds.has(
              id,
            ),
        ),
    );
  }

  async function saveAssignments() {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      const result =
        await updateDepartmentDoctors(
          facilityId,
          departmentId,
          selectedDoctorIds,
        );

      setSuccess(
        'Doctor assignments saved successfully.',
      );

      onSaved?.(
        result.doctorIds ??
          selectedDoctorIds,
      );
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to save doctor assignments.',
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border bg-white">
      <div className="border-b px-6 py-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-gray-700" />

              <h2 className="text-lg font-semibold text-gray-900">
                Assigned Doctors
              </h2>
            </div>

            <p className="mt-1 text-sm text-gray-500">
              Select doctors who belong to
              this department.
            </p>
          </div>

          <div className="rounded-lg bg-gray-100 px-3 py-2 text-sm font-medium text-gray-700">
            {selectedDoctorIds.length}{' '}
            selected
          </div>
        </div>
      </div>

      <div className="space-y-5 p-6">
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
            {success}
          </div>
        )}

        <div className="flex flex-col gap-3 md:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

            <input
              type="search"
              value={search}
              onChange={(event) =>
                setSearch(
                  event.target.value,
                )
              }
              placeholder="Search doctors..."
              className="w-full rounded-lg border py-2.5 pl-10 pr-4 text-sm outline-none focus:border-gray-900"
            />
          </div>

          <button
            type="button"
            onClick={
              selectAllVisible
            }
            disabled={
              loading ||
              filteredDoctors.length ===
                0
            }
            className="rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Select Visible
          </button>

          <button
            type="button"
            onClick={
              clearVisible
            }
            disabled={
              loading ||
              filteredDoctors.length ===
                0
            }
            className="rounded-lg border px-4 py-2.5 text-sm font-medium hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Clear Visible
          </button>
        </div>

        {loading && (
          <ListSkeleton rows={5} />
        )}

        {!loading &&
          doctors.length ===
            0 && (
            <div className="rounded-lg border border-dashed py-12 text-center">
              <Users className="mx-auto h-8 w-8 text-gray-400" />

              <p className="mt-3 text-sm font-medium text-gray-700">
                No doctors found
              </p>

              <p className="mt-1 text-xs text-gray-500">
                Add doctors before assigning
                them to departments.
              </p>
            </div>
          )}

        {!loading &&
          filteredDoctors.length >
            0 && (
            <div className="overflow-hidden rounded-lg border">
              <div className="max-h-[520px] divide-y overflow-y-auto">
                {filteredDoctors.map(
                  (doctor) => {
                    const selected =
                      selectedDoctorIds.includes(
                        doctor.id,
                      );

                    const speciality =
                      doctor.speciality ||
                      doctor.specialization;

                    return (
                      <button
                        key={
                          doctor.id
                        }
                        type="button"
                        onClick={() =>
                          toggleDoctor(
                            doctor.id,
                          )
                        }
                        className={`flex w-full items-center gap-4 px-4 py-4 text-left transition ${
                          selected
                            ? 'bg-gray-50'
                            : 'hover:bg-gray-50'
                        }`}
                      >
                        <div
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                            selected
                              ? 'border-black bg-black text-white'
                              : 'border-gray-300 bg-white'
                          }`}
                        >
                          {selected && (
                            <Check className="h-3.5 w-3.5" />
                          )}
                        </div>

                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gray-100 text-sm font-semibold text-gray-700">
                          {doctor.name
                            .charAt(
                              0,
                            )
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-gray-900">
                            {doctor.name}
                          </p>

                          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-xs text-gray-500">
                            {speciality && (
                              <span>
                                {
                                  speciality
                                }
                              </span>
                            )}

                            {doctor.email && (
                              <span>
                                {
                                  doctor.email
                                }
                              </span>
                            )}
                          </div>
                        </div>

                        {doctor.status && (
                          <span className="hidden rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600 md:inline-flex">
                            {
                              doctor.status
                            }
                          </span>
                        )}
                      </button>
                    );
                  },
                )}
              </div>
            </div>
          )}

        {!loading &&
          doctors.length >
            0 &&
          filteredDoctors.length ===
            0 && (
            <div className="rounded-lg border border-dashed py-10 text-center text-sm text-gray-500">
              No doctors match your
              search.
            </div>
          )}

        <div className="flex justify-end border-t pt-5">
          <button
            type="button"
            onClick={
              saveAssignments
            }
            disabled={
              saving ||
              loading
            }
            className="inline-flex items-center gap-2 rounded-lg bg-black px-5 py-2.5 text-sm font-medium text-white hover:bg-gray-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving && (
              <Loader2 className="h-4 w-4 animate-spin" />
            )}

            {saving
              ? 'Saving...'
              : 'Save Doctor Assignments'}
          </button>
        </div>
      </div>
    </div>
  );
}