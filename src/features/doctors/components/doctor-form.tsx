'use client';

import {
  useEffect,
  useMemo,
} from 'react';

import {
  useForm,
} from 'react-hook-form';

import {
  zodResolver,
} from '@hookform/resolvers/zod';

import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  DollarSign,
  MapPin,
  Phone,
  Save,
  ShieldCheck,
  Star,
  Stethoscope,
  UserRound,
} from 'lucide-react';

import {
  doctorSchema,
} from '../schemas/doctor-schema';

import type {
  Doctor,
} from '../types/doctor';

import type {
  DoctorFormValues,
} from '../schemas/doctor-schema';

import type {
  DoctorSpeciality,
} from '../specialities/types/speciality';

import type {
  HealthcareFacility,
} from '@/features/healthcare-facilities/types/healthcare-facility';

import { DoctorImageUpload } from './doctor-image-upload';

// ============================================================
// PROPS
// ============================================================

type DoctorFormProps = {
  mode: 'create' | 'edit';

  initialData?: Doctor | null;

  specialities?: DoctorSpeciality[];

  facilities?: HealthcareFacility[];

  onSubmit: (
    values: DoctorFormValues,
  ) => Promise<void>;

  onCancel: () => void;

  submitting?: boolean;
};

// ============================================================
// DEFAULT VALUES
// ============================================================

const defaultValues: DoctorFormValues = {
  name: '',

  specialityId: '',

  specialityName: '',

  qualification: '',

  experienceYears: 0,

  about: '',

  profileImageUrl: '',

  phone: '',

  clinicName: '',

  clinicAddress: '',

  latitude: 0,

  longitude: 0,

  consultationFee: 0,

  facilityIds: [],

  isVerified: false,

  isFeatured: false,

  isSponsored: false,

  isActive: true,
};

// ============================================================
// FIELD ERROR
// ============================================================

function FieldError({
  message,
}: {
  message?: string;
}) {
  if (!message) {
    return null;
  }

  return (
    <p className="mt-1 text-xs font-medium text-red-600">
      {message}
    </p>
  );
}

// ============================================================
// INPUT CLASS
// ============================================================

const inputClass =
  'h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

// ============================================================
// TEXTAREA CLASS
// ============================================================

const textareaClass =
  'min-h-[120px] w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100';

// ============================================================
// SECTION
// ============================================================

function FormSection({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;

  title: string;

  description?: string;

  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* ================================================== */}
      {/* HEADER */}
      {/* ================================================== */}

      <div className="border-b border-slate-100 px-5 py-4">

        <div className="flex items-start gap-3">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            {icon}
          </div>

          <div>

            <h2 className="text-sm font-bold text-slate-900">
              {title}
            </h2>

            {description && (
              <p className="mt-1 text-xs text-slate-500">
                {description}
              </p>
            )}

          </div>

        </div>

      </div>

      {/* ================================================== */}
      {/* CONTENT */}
      {/* ================================================== */}

      <div className="space-y-5 p-5">
        {children}
      </div>

    </section>
  );
}

// ============================================================
// FIELD LABEL
// ============================================================

function FieldLabel({
  children,
  required = false,
}: {
  children: React.ReactNode;

  required?: boolean;
}) {
  return (
    <label className="mb-1.5 block text-sm font-semibold text-slate-700">

      {children}

      {required && (
        <span className="ml-1 text-red-500">
          *
        </span>
      )}

    </label>
  );
}

// ============================================================
// DOCTOR FORM
// ============================================================

export function DoctorForm({
  mode,
  initialData,
  specialities = [],
  facilities = [],
  onSubmit,
  onCancel,
  submitting = false,
}: DoctorFormProps) {

  // ==========================================================
  // INITIAL VALUES
  // ==========================================================

  const initialValues =
    useMemo<DoctorFormValues>(() => {

      if (!initialData) {
        return {
          ...defaultValues,
          facilityIds: [],
        };
      }

      return {
        name:
          initialData.name ?? '',

        specialityId:
          initialData.specialityId ?? '',

        specialityName:
          initialData.specialityName ?? '',

        qualification:
          initialData.qualification ?? '',

        experienceYears:
          Number(
            initialData.experienceYears,
          ) || 0,

        about:
          initialData.about ?? '',

        profileImageUrl:
          initialData.profileImageUrl ?? '',

        phone:
          initialData.phone ?? '',

        clinicName:
          initialData.clinicName ?? '',

        clinicAddress:
          initialData.clinicAddress ?? '',

        latitude:
          Number(
            initialData.latitude,
          ) || 0,

        longitude:
          Number(
            initialData.longitude,
          ) || 0,

        consultationFee:
          Number(
            initialData.consultationFee,
          ) || 0,

        facilityIds:
          Array.isArray(
            initialData.facilityIds,
          )
            ? initialData.facilityIds
            : [],

        isVerified:
          initialData.isVerified ??
          false,

        isFeatured:
          initialData.isFeatured ??
          false,

        isSponsored:
          initialData.isSponsored ??
          false,

        isActive:
          initialData.isActive ??
          true,
      };
    }, [
      initialData,
    ]);

  // ==========================================================
  // FORM
  // ==========================================================

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: {
      errors,
    },
  } = useForm<DoctorFormValues>({
    resolver:
      zodResolver(
        doctorSchema,
      ),

    defaultValues,
  });

  // ==========================================================
  // RESET EDIT DATA
  // ==========================================================

  useEffect(() => {
    reset(
      initialValues,
    );
  }, [
    initialValues,
    reset,
  ]);

  // ==========================================================
  // WATCH
  // ==========================================================

  const specialityId =
    watch(
      'specialityId',
    );

  const facilityIds =
    watch(
      'facilityIds',
    ) ?? [];

  const isVerified =
    watch(
      'isVerified',
    );

  const isFeatured =
    watch(
      'isFeatured',
    );

  const isSponsored =
    watch(
      'isSponsored',
    );

  const isActive =
    watch(
      'isActive',
    );

  const profileImageUrl =
    watch(
      'profileImageUrl',
    ) ?? '';

  // ==========================================================
  // SPECIALITY CHANGE
  // ==========================================================

  const handleSpecialityChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ) => {

    const id =
      event.target.value;

    const selected =
      specialities.find(
        (item) =>
          item.id === id,
      );

    setValue(
      'specialityId',
      id,
      {
        shouldValidate: true,
      },
    );

    setValue(
      'specialityName',
      selected?.name ?? '',
      {
        shouldValidate: true,
      },
    );
  };

  // ==========================================================
  // FACILITY INPUT
  // ==========================================================

  const handleFacilityToggle = (facilityId: string) => {
    const current = Array.isArray(facilityIds) ? facilityIds : [];
    const next = current.includes(facilityId)
      ? current.filter((id) => id !== facilityId)
      : [...current, facilityId];

    setValue('facilityIds', next, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  // ==========================================================
  // SUBMIT
  // ==========================================================

  const submitForm = async (
    values: DoctorFormValues,
  ) => {

    await onSubmit(
      values,
    );
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <form
      onSubmit={handleSubmit(
        submitForm,
      )}
      className="space-y-6"
    >

      {/* ==================================================== */}
      {/* BASIC INFORMATION */}
      {/* ==================================================== */}

      <FormSection
        icon={
          <UserRound
            size={20}
          />
        }
        title="Basic Information"
        description="Enter the doctor's professional information."
      >

        {/* NAME */}

        <div>

          <FieldLabel required>
            Doctor Name
          </FieldLabel>

          <input
            {...register(
              'name',
            )}
            placeholder="e.g. Dr. Rajesh Patel"
            className={inputClass}
          />

          <FieldError
            message={
              errors.name?.message
            }
          />

        </div>

        {/* SPECIALITY */}

        <div>

          <FieldLabel required>
            Speciality
          </FieldLabel>

          <select
            value={
              specialityId ?? ''
            }
            onChange={
              handleSpecialityChange
            }
            className={inputClass}
          >

            <option value="">
              Select speciality
            </option>

            {Array.isArray(
              specialities,
            ) &&
              specialities.map(
                (speciality) => (
                  <option
                    key={
                      speciality.id
                    }
                    value={
                      speciality.id
                    }
                  >
                    {
                      speciality.name
                    }
                  </option>
                ),
              )}

          </select>

          <FieldError
            message={
              errors.specialityId
                ?.message
            }
          />

        </div>

        {/* QUALIFICATION */}

        <div>

          <FieldLabel required>
            Qualification
          </FieldLabel>

          <input
            {...register(
              'qualification',
            )}
            placeholder="e.g. MBBS, MD"
            className={inputClass}
          />

          <FieldError
            message={
              errors.qualification
                ?.message
            }
          />

        </div>

        {/* EXPERIENCE */}

        <div>

          <FieldLabel required>
            Experience
          </FieldLabel>

          <div className="relative">

            <input
              type="number"
              min={0}
              max={80}
              {...register(
                'experienceYears',
                {
                  valueAsNumber: true,
                },
              )}
              className={`${inputClass} pr-20`}
            />

            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
              years
            </span>

          </div>

          <FieldError
            message={
              errors.experienceYears
                ?.message
            }
          />

        </div>

        {/* ABOUT */}

        <div>

          <FieldLabel required>
            About Doctor
          </FieldLabel>

          <textarea
            {...register(
              'about',
            )}
            placeholder="Describe the doctor's experience, expertise and professional background..."
            className={
              textareaClass
            }
          />

          <FieldError
            message={
              errors.about?.message
            }
          />

        </div>

      </FormSection>

      {/* ==================================================== */}
      {/* PROFILE / CONTACT */}
      {/* ==================================================== */}

      <FormSection
        icon={
          <Phone
            size={20}
          />
        }
        title="Profile & Contact"
        description="Add profile image and contact information."
      >

        {/* IMAGE URL / UPLOAD */}

        <DoctorImageUpload
          value={profileImageUrl}
          disabled={submitting}
          onChange={(url) =>
            setValue('profileImageUrl', url, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />

        <FieldError
          message={
            errors.profileImageUrl
              ?.message
          }
        />

        {/* PHONE */}

        <div>

          <FieldLabel required>
            Phone Number
          </FieldLabel>

          <div className="relative">

            <Phone
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              {...register(
                'phone',
              )}
              placeholder="+91 98765 43210"
              className={`${inputClass} pl-10`}
            />

          </div>

          <FieldError
            message={
              errors.phone?.message
            }
          />

        </div>

      </FormSection>

      {/* ==================================================== */}
      {/* CLINIC */}
      {/* ==================================================== */}

      <FormSection
        icon={
          <Building2
            size={20}
          />
        }
        title="Clinic Information"
        description="Enter the clinic or hospital information."
      >

        {/* CLINIC NAME */}

        <div>

          <FieldLabel required>
            Clinic / Hospital Name
          </FieldLabel>

          <input
            {...register(
              'clinicName',
            )}
            placeholder="e.g. City Care Hospital"
            className={inputClass}
          />

          <FieldError
            message={
              errors.clinicName
                ?.message
            }
          />

        </div>

        {/* ADDRESS */}

        <div>

          <FieldLabel required>
            Clinic Address
          </FieldLabel>

          <textarea
            {...register(
              'clinicAddress',
            )}
            placeholder="Complete clinic address..."
            className="min-h-[100px] w-full rounded-lg border border-slate-200 bg-white px-3 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <FieldError
            message={
              errors.clinicAddress
                ?.message
            }
          />

        </div>

      </FormSection>

      {/* ==================================================== */}
      {/* LOCATION */}
      {/* ==================================================== */}

      <FormSection
        icon={
          <MapPin
            size={20}
          />
        }
        title="Location"
        description="Store the clinic's geographic coordinates."
      >

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

          {/* LATITUDE */}

          <div>

            <FieldLabel required>
              Latitude
            </FieldLabel>

            <input
              type="number"
              step="any"
              {...register(
                'latitude',
                {
                  valueAsNumber: true,
                },
              )}
              placeholder="21.1702"
              className={inputClass}
            />

            <FieldError
              message={
                errors.latitude
                  ?.message
              }
            />

          </div>

          {/* LONGITUDE */}

          <div>

            <FieldLabel required>
              Longitude
            </FieldLabel>

            <input
              type="number"
              step="any"
              {...register(
                'longitude',
                {
                  valueAsNumber: true,
                },
              )}
              placeholder="72.8311"
              className={inputClass}
            />

            <FieldError
              message={
                errors.longitude
                  ?.message
              }
            />

          </div>

        </div>

        <div className="rounded-lg border border-blue-100 bg-blue-50 px-4 py-3 text-xs text-blue-700">
          Use the exact latitude and longitude
          of the clinic. These coordinates can
          later be used for nearby-doctor
          discovery.
        </div>

      </FormSection>

      {/* ==================================================== */}
      {/* COMMERCIAL */}
      {/* ==================================================== */}

      <FormSection
        icon={
          <DollarSign
            size={20}
          />
        }
        title="Consultation"
        description="Set the consultation fee displayed to users."
      >

        <div>

          <FieldLabel required>
            Consultation Fee
          </FieldLabel>

          <div className="relative">

            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-slate-500">
              ₹
            </span>

            <input
              type="number"
              min={0}
              step="0.01"
              {...register(
                'consultationFee',
                {
                  valueAsNumber: true,
                },
              )}
              placeholder="500"
              className={`${inputClass} pl-8`}
            />

          </div>

          <FieldError
            message={
              errors.consultationFee
                ?.message
            }
          />

        </div>

      </FormSection>

      {/* ==================================================== */}
      {/* FACILITIES */}
      {/* ==================================================== */}

      <FormSection
        icon={
          <Building2
            size={20}
          />
        }
        title="Healthcare facilities"
        description="Assign this doctor to hospitals, clinics, labs, or other facilities. They will appear on those facility doctor lists."
      >

        <div>
          <FieldLabel>Facilities</FieldLabel>

          {facilities.length === 0 ? (
            <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-500">
              No healthcare facilities found. Add a facility first, then assign this doctor.
            </p>
          ) : (
            <div className="max-h-72 space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-2">
              {facilities.map((facility) => {
                const selected = facilityIds.includes(facility.id);

                return (
                  <label
                    key={facility.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-3 transition ${
                      selected
                        ? 'border-blue-200 bg-blue-50'
                        : 'border-transparent hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => handleFacilityToggle(facility.id)}
                      className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600"
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-800">
                        {facility.name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {facility.typeName || facility.type}
                        {facility.city ? ` · ${facility.city}` : ''}
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>
          )}

          <p className="mt-2 text-xs text-slate-400">
            {facilityIds.length} selected. You can still set a department later from the facility page.
          </p>

          <FieldError
            message={
              errors.facilityIds
                ?.message
            }
          />
        </div>

      </FormSection>

      {/* ==================================================== */}
      {/* PROMOTION / VISIBILITY */}
      {/* ==================================================== */}

      <FormSection
        icon={
          <Star
            size={20}
          />
        }
        title="Promotion & Visibility"
        description="Control how the doctor is promoted and displayed."
      >

        {/* FEATURED */}

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50">

          <input
            type="checkbox"
            checked={
              isFeatured ?? false
            }
            onChange={(event) =>
              setValue(
                'isFeatured',
                event.target.checked,
                {
                  shouldDirty: true,
                },
              )
            }
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />

          <div>

            <p className="text-sm font-semibold text-slate-800">
              Featured Doctor
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Give this doctor higher visibility
              in featured doctor sections.
            </p>

          </div>

        </label>

        {/* SPONSORED */}

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4 transition hover:bg-amber-50">

          <input
            type="checkbox"
            checked={
              isSponsored ?? false
            }
            onChange={(event) =>
              setValue(
                'isSponsored',
                event.target.checked,
                {
                  shouldDirty: true,
                },
              )
            }
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
          />

          <div>

            <p className="text-sm font-semibold text-slate-800">
              Sponsored Doctor
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Mark this doctor as sponsored
              promotional content.
            </p>

          </div>

        </label>

      </FormSection>

      {/* ==================================================== */}
      {/* TRUST / STATUS */}
      {/* ==================================================== */}

      <FormSection
        icon={
          <ShieldCheck
            size={20}
          />
        }
        title="Trust & Status"
        description="Manage verification and visibility status."
      >

        {/* VERIFIED */}

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50">

          <input
            type="checkbox"
            checked={
              isVerified ?? false
            }
            onChange={(event) =>
              setValue(
                'isVerified',
                event.target.checked,
                {
                  shouldDirty: true,
                },
              )
            }
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
          />

          <div>

            <div className="flex items-center gap-2">

              <p className="text-sm font-semibold text-slate-800">
                Verified Doctor
              </p>

              <BadgeCheck
                size={16}
                className="text-blue-600"
              />

            </div>

            <p className="mt-1 text-xs text-slate-500">
              Indicates that the doctor has been
              verified by GoCare administrators.
            </p>

          </div>

        </label>

        {/* ACTIVE */}

        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50">

          <input
            type="checkbox"
            checked={
              isActive ?? true
            }
            onChange={(event) =>
              setValue(
                'isActive',
                event.target.checked,
                {
                  shouldDirty: true,
                },
              )
            }
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-green-600 focus:ring-green-500"
          />

          <div>

            <p className="text-sm font-semibold text-slate-800">
              Active
            </p>

            <p className="mt-1 text-xs text-slate-500">
              Active doctors can be displayed
              to users in the GoCare application.
            </p>

          </div>

        </label>

      </FormSection>

      {/* ==================================================== */}
      {/* SUBMIT */}
      {/* ==================================================== */}

      <div className="sticky bottom-0 z-10 -mx-4 border-t border-slate-200 bg-white/95 px-4 py-4 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">

        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3">

          <button
            type="button"
            onClick={onCancel}
            disabled={
              submitting
            }
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >

            <ArrowLeft
              size={16}
            />

            Cancel

          </button>

          <button
            type="submit"
            disabled={
              submitting
            }
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >

            {submitting ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />

                Saving...
              </>
            ) : (
              <>
                <Save
                  size={16}
                />

                {mode === 'create'
                  ? 'Create Doctor'
                  : 'Save Changes'}
              </>
            )}

          </button>

        </div>

      </div>

    </form>
  );
}