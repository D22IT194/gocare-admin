'use client';

import {
  useEffect,
  useState,
} from 'react';

import {
  zodResolver,
} from '@hookform/resolvers/zod';

import {
  useForm,
} from 'react-hook-form';

import {
  Loader2,
  Save,
  X,
} from 'lucide-react';

import { EquipmentImageUpload } from './equipment-image-upload';

import {
  equipmentCategorySchema,
} from '../schemas/equipment-category-schema';

import type {
  EquipmentCategory,
} from '../types/equipment-category';

import type {
  EquipmentCategoryFormValues,
} from '../schemas/equipment-category-schema';

// ============================================================
// PROPS
// ============================================================

type Props = {
  mode: 'create' | 'edit';

  initialData?:
    | EquipmentCategory
    | null;

  onSubmit: (
    values: EquipmentCategoryFormValues,
  ) => Promise<void>;

  onCancel: () => void;

  submitting?: boolean;
};

// ============================================================
// COMPONENT
// ============================================================

export function EquipmentCategoryForm({
  mode,
  initialData,
  onSubmit,
  onCancel,
  submitting = false,
}: Props) {
  const [
    slugManuallyEdited,
    setSlugManuallyEdited,
  ] = useState(
    mode === 'edit',
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: {
      errors,
    },
  } = useForm<EquipmentCategoryFormValues>(
    {
      resolver:
        zodResolver(
          equipmentCategorySchema,
        ),

      defaultValues: {
        name:
          initialData?.name ??
          '',

        slug:
          initialData?.slug ??
          '',

        description:
          initialData?.description ??
          '',

        imageUrl:
          initialData?.imageUrl ??
          '',

        sortOrder:
          initialData?.sortOrder ??
          0,

        isActive:
          initialData?.isActive ??
          true,
      },
    },
  );

  const name =
    watch('name');

  const imageUrl =
    watch('imageUrl') ?? '';

  // ==========================================================
  // AUTO SLUG
  // ==========================================================

  useEffect(() => {
    if (
      mode === 'create' &&
      !slugManuallyEdited
    ) {
      setValue(
        'slug',
        generateSlug(name),
        {
          shouldValidate:
            true,
        },
      );
    }
  }, [
    name,
    mode,
    slugManuallyEdited,
    setValue,
  ]);

  // ==========================================================
  // SUBMIT
  // ==========================================================

  const submit = async (
    values: EquipmentCategoryFormValues,
  ) => {
    await onSubmit(
      values,
    );
  };

  return (
    <form
      onSubmit={handleSubmit(
        submit,
      )}
      className="rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="p-5 sm:p-6">
        {/* ================================================== */}
        {/* BASIC INFORMATION */}
        {/* ================================================== */}

        <div className="mb-6">
          <h2 className="text-base font-semibold text-slate-900">
            Category Information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Configure the medical
            equipment category.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* NAME */}

          <Field
            label="Category Name"
            required
            error={
              errors.name?.message
            }
          >
            <input
              {...register(
                'name',
              )}
              placeholder="e.g. Diagnostic Equipment"
              className={inputClass(
                Boolean(
                  errors.name,
                ),
              )}
            />
          </Field>

          {/* SLUG */}

          <Field
            label="Slug"
            required
            error={
              errors.slug?.message
            }
          >
            <input
              {...register(
                'slug',
                {
                  onChange: () =>
                    setSlugManuallyEdited(
                      true,
                    ),
                },
              )}
              placeholder="diagnostic-equipment"
              className={inputClass(
                Boolean(
                  errors.slug,
                ),
              )}
            />

            <p className="mt-1.5 text-xs text-slate-400">
              Lowercase letters,
              numbers and hyphens
              only.
            </p>
          </Field>

          {/* SORT ORDER */}

          <Field
            label="Sort Order"
            error={
              errors.sortOrder
                ?.message
            }
          >
            <input
              type="number"
              min={0}
              {...register(
                'sortOrder',
                {
                  valueAsNumber:
                    true,
                },
              )}
              className={inputClass(
                Boolean(
                  errors.sortOrder,
                ),
              )}
            />
          </Field>
        </div>

        <div className="mt-5">
          <EquipmentImageUpload
            value={imageUrl}
            disabled={submitting}
            folder="medical-equipment-categories"
            label="Category image"
            description="Upload from storage or paste an image URL."
            onChange={(value) =>
              setValue('imageUrl', value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
          {errors.imageUrl?.message && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.imageUrl.message}
            </p>
          )}
        </div>

        {/* DESCRIPTION */}

        <div className="mt-5">
          <Field
            label="Description"
            error={
              errors.description
                ?.message
            }
          >
            <textarea
              {...register(
                'description',
              )}
              rows={4}
              placeholder="Describe this equipment category..."
              className={`${inputClass(
                Boolean(
                  errors.description,
                ),
              )} resize-none`}
            />
          </Field>
        </div>

        {/* ================================================== */}
        {/* STATUS */}
        {/* ================================================== */}

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <label className="flex cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              {...register(
                'isActive',
              )}
              className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
            />

            <span>
              <span className="block text-sm font-semibold text-slate-800">
                Active Category
              </span>

              <span className="mt-0.5 block text-xs text-slate-500">
                Active categories can
                be selected when
                creating medical
                equipment.
              </span>
            </span>
          </label>
        </div>
      </div>

      {/* ==================================================== */}
      {/* ACTIONS */}
      {/* ==================================================== */}

      <div className="flex flex-col-reverse gap-3 border-t border-slate-200 bg-slate-50 p-4 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X size={16} />

          Cancel
        </button>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <Loader2
              size={16}
              className="animate-spin"
            />
          ) : (
            <Save
              size={16}
            />
          )}

          {mode === 'create'
            ? 'Create Category'
            : 'Save Changes'}
        </button>
      </div>
    </form>
  );
}

// ============================================================
// FIELD
// ============================================================

function Field({
  label,
  required = false,
  error,
  children,
}: {
  label: string;

  required?: boolean;

  error?: string;

  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}

        {required && (
          <span className="ml-1 text-red-500">
            *
          </span>
        )}
      </label>

      {children}

      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

// ============================================================
// INPUT CLASS
// ============================================================

function inputClass(
  hasError: boolean,
) {
  return `w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition ${
    hasError
      ? 'border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-100'
      : 'border-slate-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
  }`;
}

// ============================================================
// SLUG GENERATOR
// ============================================================

function generateSlug(
  value: string,
) {
  return value
    .toLowerCase()
    .trim()
    .replace(
      /[^a-z0-9]+/g,
      '-',
    )
    .replace(
      /^-+|-+$/g,
      '',
    );
}