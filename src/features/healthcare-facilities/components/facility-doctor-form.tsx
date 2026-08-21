'use client';

import {
  Loader2,
  Plus,
  Search,
  Stethoscope,
  X,
} from 'lucide-react';

import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import { ListSkeleton } from '@/components/common/skeleton';

import { toast } from 'sonner';

import {
  useAssignDoctorToFacility,
} from '../hooks/use-facility-doctors';

import type {
  FacilityDoctorInput,
} from '../types/facility-doctor';

import {
  getDoctors,
} from '@/features/doctors/services/doctor-service';

import type {
  Doctor,
  GetDoctorsParams,
} from '@/features/doctors/types/doctor';

// ============================================================
// PROPS
// ============================================================

type Props = {
  facilityId: string;

  existingDoctorIds?: string[];

  departments?: string[];

  onSuccess?: () => void;

  onCancel?: () => void;
};

// ============================================================
// COMPONENT
// ============================================================

export function FacilityDoctorForm({
  facilityId,
  existingDoctorIds = [],
  departments = [],
  onSuccess,
  onCancel,
}: Props) {
  // ==========================================================
  // FORM STATE
  // ==========================================================

  const [
    doctorId,
    setDoctorId,
  ] = useState('');

  const [
    department,
    setDepartment,
  ] = useState('');

  const [
    displayOrder,
    setDisplayOrder,
  ] = useState(0);

  const [
    isActive,
    setIsActive,
  ] = useState(true);

  const [
    isFeatured,
    setIsFeatured,
  ] = useState(false);

  const [
    isSponsored,
    setIsSponsored,
  ] = useState(false);

  const [
    promotionLabel,
    setPromotionLabel,
  ] = useState('');

  const [
    promotionStartDate,
    setPromotionStartDate,
  ] = useState('');

  const [
    promotionEndDate,
    setPromotionEndDate,
  ] = useState('');

  // ==========================================================
  // DOCTOR SEARCH
  // ==========================================================

  const [
    search,
    setSearch,
  ] = useState('');

  const [
    doctors,
    setDoctors,
  ] = useState<Doctor[]>([]);

  const [
    doctorsLoading,
    setDoctorsLoading,
  ] = useState(false);

  const [
    doctorsError,
    setDoctorsError,
  ] = useState<string | null>(
    null,
  );

  const [
    selectedDoctor,
    setSelectedDoctor,
  ] = useState<Doctor | null>(
    null,
  );

  // ==========================================================
  // MUTATION
  // ==========================================================

  const assignMutation =
    useAssignDoctorToFacility(
      facilityId,
    );

  // ==========================================================
  // LOAD DOCTORS
  // ==========================================================

  useEffect(() => {
    let mounted = true;

    const loadDoctors =
      async () => {
        try {
          setDoctorsLoading(true);
          setDoctorsError(null);

          const params:
            GetDoctorsParams = {
            page: 1,
            pageSize: 50,
            active: true,
            search:
              search.trim() || undefined,
          };

          const response =
            await getDoctors(params);

          if (!mounted) {
            return;
          }

          setDoctors(
            response.data.filter(
              (doctor) =>
                !existingDoctorIds.includes(
                  doctor.id,
                ),
            ),
          );
        } catch (error) {
          if (!mounted) {
            return;
          }

          console.error(
            'Failed to load doctors:',
            error,
          );

          setDoctorsError(
            error instanceof Error
              ? error.message
              : 'Unable to load doctors.',
          );
        } finally {
          if (mounted) {
            setDoctorsLoading(false);
          }
        }
      };

    const timer =
      window.setTimeout(
        () => {
          void loadDoctors();
        },
        300,
      );

    return () => {
      mounted = false;
      window.clearTimeout(timer);
    };
  }, [
    search,
    existingDoctorIds,
  ]);

  // ==========================================================
  // SELECTED DOCTOR
  // ==========================================================

  const doctorOptions =
    useMemo(
      () => {
        if (
          selectedDoctor &&
          !doctors.some(
            (doctor) =>
              doctor.id ===
              selectedDoctor.id,
          )
        ) {
          return [
            selectedDoctor,
            ...doctors,
          ];
        }

        return doctors;
      },
      [
        doctors,
        selectedDoctor,
      ],
    );

  // ==========================================================
  // SELECT DOCTOR
  // ==========================================================

  const handleDoctorSelect =
    (
      doctor: Doctor,
    ) => {
      setSelectedDoctor(
        doctor,
      );

      setDoctorId(
        doctor.id,
      );

      if (!department) {
        setDepartment(
          doctor.specialityName,
        );
      }

      setSearch('');
    };

  // ==========================================================
  // REMOVE SELECTED DOCTOR
  // ==========================================================

  const clearDoctor =
    () => {
      setSelectedDoctor(
        null,
      );

      setDoctorId('');

      setDepartment('');

      setSearch('');
    };

  // ==========================================================
  // SUBMIT
  // ==========================================================

  const handleSubmit =
    async (
      event: React.FormEvent<HTMLFormElement>,
    ) => {
      event.preventDefault();

      if (!doctorId) {
        toast.error(
          'Please select a doctor.',
        );

        return;
      }

      if (
        promotionStartDate &&
        promotionEndDate &&
        promotionEndDate <
          promotionStartDate
      ) {
        toast.error(
          'Promotion end date cannot be before the start date.',
        );

        return;
      }

      const input:
        FacilityDoctorInput = {
        doctorId,

        department:
          department.trim(),

        displayOrder:

          Number.isFinite(
            displayOrder,
          )
            ? displayOrder
            : 0,

        isActive,

        isFeatured,

        isSponsored,

        promotionLabel:
          promotionLabel.trim() ||
          undefined,

        promotionStartDate:
          promotionStartDate ||
          undefined,

        promotionEndDate:
          promotionEndDate ||
          undefined,
      };

      try {
        await assignMutation.mutateAsync(
          input,
        );

        toast.success(
          'Doctor attached to facility successfully.',
        );

        onSuccess?.();

        clearDoctor();

        setDisplayOrder(0);
        setIsActive(true);
        setIsFeatured(false);
        setIsSponsored(false);
        setPromotionLabel('');
        setPromotionStartDate('');
        setPromotionEndDate('');
      } catch (error) {
        console.error(
          'Failed to attach doctor:',
          error,
        );

        toast.error(
          error instanceof Error
            ? error.message
            : 'Unable to attach doctor.',
        );
      }
    };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      {/* ==================================================== */}
      {/* DOCTOR */}
      {/* ==================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="mb-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
            <Stethoscope
              size={19}
              className="text-blue-600"
            />

            Attach Doctor
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Select an existing doctor from the
            doctor directory.
          </p>
        </div>

        {selectedDoctor ? (
          <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50 p-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                <Stethoscope size={18} />
              </div>

              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  {selectedDoctor.name}
                </p>

                <p className="mt-0.5 truncate text-xs text-slate-500">
                  {
                    selectedDoctor.specialityName
                  }

                  {' • '}

                  {
                    selectedDoctor.qualification
                  }
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={
                clearDoctor
              }
              className="rounded-lg p-2 text-slate-500 transition hover:bg-white hover:text-red-600"
              aria-label="Remove selected doctor"
            >
              <X size={18} />
            </button>
          </div>
        ) : (
          <>
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(
                  event,
                ) =>
                  setSearch(
                    event.target.value,
                  )
                }
                placeholder="Search doctor by name or speciality..."
                className="h-11 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="mt-3 max-h-64 overflow-y-auto rounded-xl border border-slate-200">
              {doctorsLoading ? (
                <div className="p-3">
                  <ListSkeleton rows={4} />
                </div>
              ) : doctorsError ? (
                <div className="p-5 text-center text-sm text-red-600">
                  {doctorsError}
                </div>
              ) : doctorOptions.length ===
                0 ? (
                <div className="p-6 text-center text-sm text-slate-500">
                  No available doctors found.
                </div>
              ) : (
                doctorOptions.map(
                  (
                    doctor,
                  ) => (
                    <button
                      key={
                        doctor.id
                      }
                      type="button"
                      onClick={() =>
                        handleDoctorSelect(
                          doctor,
                        )
                      }
                      className="flex w-full items-center gap-3 border-b border-slate-100 px-4 py-3 text-left transition last:border-b-0 hover:bg-slate-50"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
                        <Stethoscope
                          size={16}
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-900">
                          {
                            doctor.name
                          }
                        </p>

                        <p className="truncate text-xs text-slate-500">
                          {
                            doctor.specialityName
                          }

                          {' • '}

                          {
                            doctor.experienceYears
                          }{' '}
                          years
                        </p>
                      </div>

                      <Plus
                        size={17}
                        className="text-slate-400"
                      />
                    </button>
                  ),
                )
              )}
            </div>
          </>
        )}
      </section>

      {/* ==================================================== */}
      {/* DEPARTMENT */}
      {/* ==================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">
          Department
        </h2>

        <p className="mt-1 text-sm text-slate-500">
          Place the doctor under a hospital department.
        </p>

        {departments.length > 0 ? (
          <select
            value={department}
            onChange={(event) =>
              setDepartment(
                event.target.value,
              )
            }
            className="mt-4 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          >
            <option value="">
              Select department
            </option>

            {departments.map(
              (item) => (
                <option
                  key={item}
                  value={item}
                >
                  {item}
                </option>
              ),
            )}
          </select>
        ) : (
          <input
            type="text"
            value={department}
            onChange={(event) =>
              setDepartment(
                event.target.value,
              )
            }
            placeholder="e.g. Cardiology"
            className="mt-4 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        )}
      </section>

      {/* ==================================================== */}
      {/* VISIBILITY */}
      {/* ==================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-base font-semibold text-slate-900">
          Visibility & Promotion
        </h2>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <ToggleField
            label="Active"
            checked={isActive}
            onChange={
              setIsActive
            }
          />

          <ToggleField
            label="Featured"
            checked={isFeatured}
            onChange={
              setIsFeatured
            }
          />

          <ToggleField
            label="Sponsored"
            checked={isSponsored}
            onChange={
              setIsSponsored
            }
          />
        </div>
      </section>

      {/* ==================================================== */}
      {/* PROMOTION */}
      {/* ==================================================== */}

      {isSponsored && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50/40 p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Promotion Details
          </h2>

          <div className="mt-4 space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Promotion Label
              </label>

              <input
                type="text"
                value={
                  promotionLabel
                }
                onChange={(
                  event,
                ) =>
                  setPromotionLabel(
                    event.target.value,
                  )
                }
                placeholder="e.g. Featured Doctor"
                className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  Start Date
                </label>

                <input
                  type="date"
                  value={
                    promotionStartDate
                  }
                  onChange={(
                    event,
                  ) =>
                    setPromotionStartDate(
                      event.target.value,
                    )
                  }
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">
                  End Date
                </label>

                <input
                  type="date"
                  value={
                    promotionEndDate
                  }
                  onChange={(
                    event,
                  ) =>
                    setPromotionEndDate(
                      event.target.value,
                    )
                  }
                  className="h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ==================================================== */}
      {/* DISPLAY ORDER */}
      {/* ==================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <label className="block text-sm font-medium text-slate-700">
          Display Order
        </label>

        <p className="mt-1 text-xs text-slate-500">
          Lower numbers appear first.
        </p>

        <input
          type="number"
          min={0}
          value={displayOrder}
          onChange={(event) =>
            setDisplayOrder(
              Number(
                event.target.value,
              ),
            )
          }
          className="mt-3 h-11 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:max-w-xs"
        />
      </section>

      {/* ==================================================== */}
      {/* ACTIONS */}
      {/* ==================================================== */}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            disabled={
              assignMutation.isPending
            }
            onClick={
              onCancel
            }
            className="h-11 rounded-xl border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={
            assignMutation.isPending ||
            !doctorId
          }
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {assignMutation.isPending && (
            <Loader2
              size={17}
              className="animate-spin"
            />
          )}

          Attach Doctor
        </button>
      </div>
    </form>
  );
}

// ============================================================
// TOGGLE FIELD
// ============================================================

type ToggleFieldProps = {
  label: string;

  checked: boolean;

  onChange: (
    value: boolean,
  ) => void;
};

function ToggleField({
  label,
  checked,
  onChange,
}: ToggleFieldProps) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
      <span className="text-sm font-medium text-slate-700">
        {label}
      </span>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() =>
          onChange(
            !checked,
          )
        }
        className={`relative h-6 w-11 rounded-full transition ${
          checked
            ? 'bg-blue-600'
            : 'bg-slate-300'
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
            checked
              ? 'left-6'
              : 'left-1'
          }`}
        />
      </button>
    </label>
  );
}