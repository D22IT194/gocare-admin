'use client';

import Link from 'next/link';

import {
  Building2,
  CheckCircle2,
  Clock3,
  Globe,
  Image as ImageIcon,
  Loader2,
  MapPin,
  Phone,
  ShieldCheck,
  Trash2,
} from 'lucide-react';

import {
  useEffect,
  useState,
} from 'react';

import {
  useForm,
} from 'react-hook-form';

import {
  zodResolver,
} from '@hookform/resolvers/zod';

import {
  toast,
} from 'sonner';

import {
  createHealthcareFacility,
  updateHealthcareFacility,
} from '../services/healthcare-facility-service';

import {
  useFacilityTypes,
} from '../hooks/use-facility-types';

import {
  healthcareFacilitySchema,
} from '../schemas/healthcare-facility-schema';

import type {
  HealthcareFacility,
  HealthcareFacilityInput,
} from '../types/healthcare-facility';

import type {
  HealthcareFacilityFormValues,
} from '../schemas/healthcare-facility-schema';

// ============================================================
// PROPS
// ============================================================

type Props = {
  mode: 'create' | 'edit';

  facility?: HealthcareFacility | null;

  onSuccess: (
    facility: HealthcareFacility,
  ) => void;

  onCancel: () => void;

  onDelete?: () => void;

  deleting?: boolean;
};

// ============================================================
// DEFAULT VALUES
// ============================================================

const defaultValues:
  HealthcareFacilityFormValues = {
    name: '',

    type: '',

    typeId: '',

    typeName: '',

    description: '',

    phone: '',

    email: '',

    website: '',

    address: '',

    city: '',

    latitude: 0,

    longitude: 0,

    logoUrl: '',

    coverImageUrl: '',

    isActive: true,

    isVerified: false,

    isFeatured: false,

    isSponsored: false,

    isEmergencyAvailable: false,

    isOpen24Hours: false,
  };

// ============================================================
// COMPONENT
// ============================================================

export function FacilityForm({
  mode,
  facility,
  onSuccess,
  onCancel,
  onDelete,
  deleting = false,
}: Props) {
  // ==========================================================
  // STATE
  // ==========================================================

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const {
    types,
    loading: loadingTypes,
    error: typesError,
  } = useFacilityTypes();

  // ==========================================================
  // FORM
  // ==========================================================

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: {
      errors,
    },
  } =
    useForm<HealthcareFacilityFormValues>(
      {
        resolver:
          zodResolver(
            healthcareFacilitySchema,
          ),

        defaultValues,
      },
    );

  // ==========================================================
  // WATCH
  // ==========================================================

  const selectedTypeId =
    watch('typeId');

  const typeOptions = types.filter(
    (item) =>
      item.isActive ||
      item.id === selectedTypeId ||
      item.id === facility?.typeId ||
      item.slug === facility?.type,
  );

  // ==========================================================
  // LOAD EDIT DATA
  // ==========================================================

  useEffect(() => {
    if (
      mode !== 'edit' ||
      !facility
    ) {
      reset(
        defaultValues,
      );

      return;
    }

    reset({
      name:
        facility.name,

      type:
        facility.type ??
        '',

      typeId:
        facility.typeId ??
        '',

      typeName:
        facility.typeName ??
        '',

      description:
        facility.description ??
        '',

      phone:
        facility.phone,

      email:
        facility.email ??
        '',

      website:
        facility.website ??
        '',

      address:
        facility.address,

      city:
        facility.city,

      latitude:
        facility.latitude,

      longitude:
        facility.longitude,

      logoUrl:
        facility.logoUrl ??
        '',

      coverImageUrl:
        facility.coverImageUrl ??
        '',

      isActive:
        facility.isActive,

      isVerified:
        facility.isVerified,

      isFeatured:
        facility.isFeatured,

      isSponsored:
        facility.isSponsored,

      isEmergencyAvailable:
        facility.isEmergencyAvailable,

      isOpen24Hours:
        facility.isOpen24Hours,
    });
  }, [
    mode,
    facility,
    reset,
  ]);

  useEffect(() => {
    if (types.length === 0) {
      return;
    }

    const currentTypeId =
      selectedTypeId;

    if (currentTypeId) {
      return;
    }

    const match =
      types.find(
        (item) =>
          item.id ===
            facility?.typeId ||
          item.slug ===
            facility?.type ||
          item.name ===
            facility?.typeName,
      );

    if (!match) {
      return;
    }

    setValue('typeId', match.id);
    setValue('type', match.slug);
    setValue('typeName', match.name);
  }, [
    types,
    facility,
    selectedTypeId,
    setValue,
  ]);

  // ==========================================================
  // SUBMIT
  // ==========================================================

  const onSubmit =
    async (
      values: HealthcareFacilityFormValues,
    ) => {
      try {
        setSubmitting(
          true,
        );

        const payload:
          HealthcareFacilityInput =
          {
            name:
              values.name,

            type:
              values.type,

            typeId:
              values.typeId,

            typeName:
              values.typeName,

            description:
              values.description ??
              '',

            phone:
              values.phone,

            email:
              values.email ||
              undefined,

            website:
              values.website ||
              undefined,

            address:
              values.address,

            city:
              values.city,

            latitude:
              values.latitude,

            longitude:
              values.longitude,

            logoUrl:
              values.logoUrl ||
              undefined,

            coverImageUrl:
              values.coverImageUrl ||
              undefined,

            isActive:
              values.isActive,

            isVerified:
              values.isVerified,

            isFeatured:
              values.isFeatured,

            isSponsored:
              values.isSponsored,

            isEmergencyAvailable:
              values.isEmergencyAvailable,

            isOpen24Hours:
              values.isOpen24Hours,
          };

        let result:
          HealthcareFacility;

        if (
          mode === 'create'
        ) {
          result =
            await createHealthcareFacility(
              payload,
            );
        } else {
          if (!facility) {
            throw new Error(
              'Facility information is missing.',
            );
          }

          result =
            await updateHealthcareFacility(
              facility.id,
              payload,
            );
        }

        toast.success(
          mode === 'create'
            ? 'Healthcare facility created successfully.'
            : 'Healthcare facility updated successfully.',
        );

        onSuccess(
          result,
        );
      } catch (error) {
        console.error(
          'Failed to save healthcare facility:',
          error,
        );

        toast.error(
          error instanceof Error
            ? error.message
            : 'Unable to save healthcare facility.',
        );
      } finally {
        setSubmitting(
          false,
        );
      }
    };

  // ==========================================================
  // FIELD ERROR
  // ==========================================================

  const fieldError =
    (
      message?: string,
    ) => {
      if (!message) {
        return null;
      }

      return (
        <p className="mt-1 text-xs text-red-600">
          {message}
        </p>
      );
    };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <form
      onSubmit={handleSubmit(
        onSubmit,
      )}
      className="space-y-6"
    >

      {/* ==================================================== */}
      {/* BASIC INFORMATION */}
      {/* ==================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 px-5 py-4">

          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

              <Building2
                size={20}
              />

            </div>

            <div>

              <h2 className="font-semibold text-slate-900">
                Basic Information
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                Main information about the healthcare facility.
              </p>

            </div>

          </div>

        </div>

        <div className="grid gap-5 p-5 md:grid-cols-2">

          {/* NAME */}

          <div className="md:col-span-2">

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Facility Name
              <span className="text-red-500">
                {' '}*
              </span>
            </label>

            <input
              {...register(
                'name',
              )}
              placeholder="e.g. Sunshine Multispeciality Hospital"
              className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            {fieldError(
              errors.name?.message,
            )}

          </div>

          {/* TYPE */}

          <div className="md:col-span-2">

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Facility Type
              <span className="text-red-500"> *</span>
            </label>

            <select
              value={selectedTypeId}
              onChange={(event) => {
                const selected =
                  types.find(
                    (item) =>
                      item.id ===
                      event.target.value,
                  );

                setValue(
                  'typeId',
                  selected?.id ?? '',
                  {
                    shouldDirty: true,
                    shouldValidate: true,
                  },
                );

                setValue(
                  'type',
                  selected?.slug ?? '',
                  {
                    shouldDirty: true,
                    shouldValidate: true,
                  },
                );

                setValue(
                  'typeName',
                  selected?.name ?? '',
                  {
                    shouldDirty: true,
                    shouldValidate: true,
                  },
                );
              }}
              disabled={loadingTypes}
              className="h-11 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">
                {loadingTypes
                  ? 'Loading types...'
                  : 'Select facility type'}
              </option>

              {typeOptions.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                >
                  {item.name}
                </option>
              ))}
            </select>

            {fieldError(
              errors.typeId?.message ??
                errors.type?.message,
            )}

            {typesError && (
              <p className="mt-1.5 text-xs text-red-600">
                {typesError}
              </p>
            )}

            {!loadingTypes &&
              !typesError &&
              typeOptions.length === 0 && (
                <p className="mt-1.5 text-xs text-amber-700">
                  No facility types yet. Add them on the Facility Types page first.
                </p>
              )}

            <p className="mt-1.5 text-xs text-slate-500">
              Manage types such as Hospital, Clinic, or Lab on the{' '}
              <Link
                href="/healthcare/facility-types"
                className="font-semibold text-blue-700 hover:underline"
              >
                Facility Types
              </Link>{' '}
              page.
            </p>

          </div>

          {/* DESCRIPTION */}

          <div className="md:col-span-2">

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Description
            </label>

            <textarea
              {...register(
                'description',
              )}
              rows={5}
              placeholder="Describe this healthcare facility..."
              className="w-full resize-y rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            {fieldError(
              errors.description?.message,
            )}

          </div>

        </div>

      </section>

      {/* ==================================================== */}
      {/* CONTACT */}
      {/* ==================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 px-5 py-4">

          <h2 className="font-semibold text-slate-900">
            Contact Information
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Public contact information for users.
          </p>

        </div>

        <div className="grid gap-5 p-5 md:grid-cols-2">

          {/* PHONE */}

          <div>

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Phone
              <span className="text-red-500">
                {' '}*
              </span>
            </label>

            <div className="relative">

              <Phone
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                {...register(
                  'phone',
                )}
                placeholder="+91 98765 43210"
                className="h-11 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {fieldError(
              errors.phone?.message,
            )}

          </div>

          {/* EMAIL */}

          <div>

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Email
            </label>

            <input
              type="email"
              {...register(
                'email',
              )}
              placeholder="contact@example.com"
              className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            {fieldError(
              errors.email?.message,
            )}

          </div>

          {/* WEBSITE */}

          <div className="md:col-span-2">

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Website
            </label>

            <div className="relative">

              <Globe
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                {...register(
                  'website',
                )}
                placeholder="https://example.com"
                className="h-11 w-full rounded-lg border border-slate-200 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />

            </div>

            {fieldError(
              errors.website?.message,
            )}

          </div>

        </div>

      </section>

      {/* ==================================================== */}
      {/* LOCATION */}
      {/* ==================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 px-5 py-4">

          <div className="flex items-center gap-3">

            <MapPin
              size={20}
              className="text-blue-600"
            />

            <div>

              <h2 className="font-semibold text-slate-900">
                Location
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                Address and map coordinates.
              </p>

            </div>

          </div>

        </div>

        <div className="grid gap-5 p-5 md:grid-cols-2">

          {/* ADDRESS */}

          <div className="md:col-span-2">

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Address
              <span className="text-red-500">
                {' '}*
              </span>
            </label>

            <textarea
              {...register(
                'address',
              )}
              rows={3}
              placeholder="Full facility address"
              className="w-full resize-y rounded-lg border border-slate-200 px-3 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            {fieldError(
              errors.address?.message,
            )}

          </div>

          {/* CITY */}

          <div>

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              City
              <span className="text-red-500">
                {' '}*
              </span>
            </label>

            <input
              {...register(
                'city',
              )}
              placeholder="Surat"
              className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            {fieldError(
              errors.city?.message,
            )}

          </div>

          {/* LATITUDE */}

          <div>

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Latitude
            </label>

            <input
              type="number"
              step="any"
              {...register(
                'latitude',
                {
                  valueAsNumber:
                    true,
                },
              )}
              className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            {fieldError(
              errors.latitude?.message,
            )}

          </div>

          {/* LONGITUDE */}

          <div>

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Longitude
            </label>

            <input
              type="number"
              step="any"
              {...register(
                'longitude',
                {
                  valueAsNumber:
                    true,
                },
              )}
              className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            {fieldError(
              errors.longitude?.message,
            )}

          </div>

        </div>

      </section>

      {/* ==================================================== */}
      {/* BRANDING */}
      {/* ==================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 px-5 py-4">

          <div className="flex items-center gap-3">

            <ImageIcon
              size={20}
              className="text-blue-600"
            />

            <div>

              <h2 className="font-semibold text-slate-900">
                Branding
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                Images used for the facility profile.
              </p>

            </div>

          </div>

        </div>

        <div className="grid gap-5 p-5 md:grid-cols-2">

          {/* LOGO */}

          <div>

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Logo URL
            </label>

            <input
              {...register(
                'logoUrl',
              )}
              placeholder="https://..."
              className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            {fieldError(
              errors.logoUrl?.message,
            )}

          </div>

          {/* COVER */}

          <div>

            <label className="mb-1.5 block text-sm font-medium text-slate-700">
              Cover Image URL
            </label>

            <input
              {...register(
                'coverImageUrl',
              )}
              placeholder="https://..."
              className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            {fieldError(
              errors.coverImageUrl?.message,
            )}

          </div>

        </div>

      </section>

      {/* ==================================================== */}
      {/* VISIBILITY & PROMOTION */}
      {/* ==================================================== */}

      <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">

        <div className="border-b border-slate-100 px-5 py-4">

          <h2 className="font-semibold text-slate-900">
            Visibility & Promotion
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Control how the facility appears in GoCare.
          </p>

        </div>

        <div className="grid gap-3 p-5 md:grid-cols-2">

          <ToggleField
            label="Active"
            description="Facility is visible to users."
            icon={
              <CheckCircle2
                size={18}
              />
            }
            checked={
              watch(
                'isActive',
              )
            }
            onChange={(
              value,
            ) =>
              setValue(
                'isActive',
                value,
                {
                  shouldDirty:
                    true,
                },
              )
            }
          />

          <ToggleField
            label="Verified"
            description="Show the verified facility badge."
            icon={
              <ShieldCheck
                size={18}
              />
            }
            checked={
              watch(
                'isVerified',
              )
            }
            onChange={(
              value,
            ) =>
              setValue(
                'isVerified',
                value,
                {
                  shouldDirty:
                    true,
                },
              )
            }
          />

          <ToggleField
            label="Featured"
            description="Prioritize the facility in featured sections."
            icon={
              <Building2
                size={18}
              />
            }
            checked={
              watch(
                'isFeatured',
              )
            }
            onChange={(
              value,
            ) =>
              setValue(
                'isFeatured',
                value,
                {
                  shouldDirty:
                    true,
                },
              )
            }
          />

          <ToggleField
            label="Sponsored"
            description="Mark this facility as a sponsored listing."
            icon={
              <Globe
                size={18}
              />
            }
            checked={
              watch(
                'isSponsored',
              )
            }
            onChange={(
              value,
            ) =>
              setValue(
                'isSponsored',
                value,
                {
                  shouldDirty:
                    true,
                },
              )
            }
          />

          <ToggleField
            label="Emergency Available"
            description="Facility provides emergency services."
            icon={
              <Clock3
                size={18}
              />
            }
            checked={
              watch(
                'isEmergencyAvailable',
              )
            }
            onChange={(
              value,
            ) =>
              setValue(
                'isEmergencyAvailable',
                value,
                {
                  shouldDirty:
                    true,
                },
              )
            }
          />

          <ToggleField
            label="Open 24 Hours"
            description="Facility operates 24 hours."
            icon={
              <Clock3
                size={18}
              />
            }
            checked={
              watch(
                'isOpen24Hours',
              )
            }
            onChange={(
              value,
            ) =>
              setValue(
                'isOpen24Hours',
                value,
                {
                  shouldDirty:
                    true,
                },
              )
            }
          />

        </div>

      </section>

      {/* ==================================================== */}
      {/* ACTIONS */}
      {/* ==================================================== */}

      <div className="sticky bottom-0 z-20 rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-lg backdrop-blur">

        <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">

          {mode === 'edit' && onDelete ? (
            <button
              type="button"
              disabled={submitting || deleting}
              onClick={onDelete}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-red-200 px-5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              {deleting ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Trash2 size={16} />
              )}
              Delete Facility
            </button>
          ) : (
            <div />
          )}

          <div className="flex flex-col-reverse gap-3 sm:flex-row">

          <button
            type="button"
            disabled={
              submitting
            }
            onClick={
              onCancel
            }
            className="h-11 rounded-lg border border-slate-200 px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              submitting
            }
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >

            {submitting ? (
              <>
                <Loader2
                  size={17}
                  className="animate-spin"
                />

                Saving...
              </>
            ) : (
              <>
                <CheckCircle2
                  size={17}
                />

                {mode ===
                'create'
                  ? 'Create Facility'
                  : 'Save Changes'}
              </>
            )}

          </button>

          </div>

        </div>

      </div>

    </form>
  );
}

// ============================================================
// TOGGLE FIELD
// ============================================================

type ToggleFieldProps = {
  label: string;

  description: string;

  icon: React.ReactNode;

  checked: boolean;

  onChange: (
    value: boolean,
  ) => void;
};

function ToggleField({
  label,
  description,
  icon,
  checked,
  onChange,
}: ToggleFieldProps) {
  return (
    <button
      type="button"
      onClick={() =>
        onChange(
          !checked,
        )
      }
      className={`flex items-center gap-3 rounded-xl border p-4 text-left transition ${
        checked
          ? 'border-blue-200 bg-blue-50'
          : 'border-slate-200 bg-white hover:bg-slate-50'
      }`}
    >

      <div
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
          checked
            ? 'bg-blue-600 text-white'
            : 'bg-slate-100 text-slate-500'
        }`}
      >
        {icon}
      </div>

      <div className="min-w-0 flex-1">

        <p className="text-sm font-semibold text-slate-800">
          {label}
        </p>

        <p className="mt-0.5 text-xs text-slate-500">
          {description}
        </p>

      </div>

      <div
        className={`relative h-6 w-11 rounded-full transition ${
          checked
            ? 'bg-blue-600'
            : 'bg-slate-300'
        }`}
      >

        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow-sm transition ${
            checked
              ? 'left-6'
              : 'left-1'
          }`}
        />

      </div>

    </button>
  );
}