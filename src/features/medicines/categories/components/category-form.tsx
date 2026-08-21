"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { EquipmentImageUpload } from "@/features/medical-equipment/components/equipment-image-upload";

import {
  medicineCategorySchema,
  type MedicineCategoryFormValues,
} from "../schemas/medicine-category-schema";
import type { MedicineCategory } from "../models/medicine-category";
import {
  createMedicineCategory,
  updateMedicineCategory,
} from "../services/medicine-category-service";

type CategoryFormProps = {
  category?: MedicineCategory;
};

export function CategoryForm({ category }: CategoryFormProps) {
  const router = useRouter();
  const isEdit = Boolean(category);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<MedicineCategoryFormValues>({
    resolver: zodResolver(medicineCategorySchema),
    defaultValues: {
      name: category?.name ?? "",
      description: category?.description ?? "",
      imageUrl: category?.imageUrl ?? "",
      iconName: category?.iconName ?? "",
      isActive: category?.isActive ?? true,
      sortOrder: category?.sortOrder ?? 0,
    },
  });

  const imageUrl = watch("imageUrl");

  useEffect(() => {
    if (!category) {
      return;
    }

    reset({
      name: category.name,
      description: category.description ?? "",
      imageUrl: category.imageUrl ?? "",
      iconName: category.iconName ?? "",
      isActive: category.isActive,
      sortOrder: category.sortOrder,
    });
  }, [category, reset]);

  async function onSubmit(values: MedicineCategoryFormValues) {
    try {
      const payload = {
        name: values.name.trim(),
        description: values.description?.trim() ?? "",
        imageUrl: values.imageUrl?.trim() ?? "",
        iconName: values.iconName?.trim() ?? "",
        isActive: values.isActive,
        sortOrder: values.sortOrder,
      };

      if (category) {
        await updateMedicineCategory(category.id, payload);
        toast.success("Medicine category updated.");
      } else {
        await createMedicineCategory(payload);
        toast.success("Medicine category created.");
      }

      router.push("/medicines/categories");
      router.refresh();
    } catch (error) {
      console.error("Save category error:", error);
      toast.error(
        error instanceof Error ? error.message : "Unable to save category.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Basic information"
          description="Name and description users will see for this category."
        />

        <div className="mt-6 space-y-5">
          <Field label="Category name" required error={errors.name?.message}>
            <input
              {...register("name")}
              placeholder="e.g. Pain Relief"
              className={inputClass(Boolean(errors.name))}
            />
          </Field>

          <Field label="Description" error={errors.description?.message}>
            <textarea
              rows={4}
              {...register("description")}
              placeholder="Describe the type of medicines in this category..."
              className={`${inputClass(Boolean(errors.description))} resize-y py-3`}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Category image"
          description="Upload from storage or paste an image URL."
        />
        <div className="mt-5">
          <EquipmentImageUpload
            value={imageUrl ?? ""}
            label="Category photo"
            description="Upload from storage or paste an image URL."
            folder="medicine-categories"
            disabled={isSubmitting}
            onChange={(value) =>
              setValue("imageUrl", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
          {errors.imageUrl ? (
            <p className="mt-2 text-xs font-medium text-red-600">
              {errors.imageUrl.message}
            </p>
          ) : null}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Display settings"
          description="Icon, sort order, and visibility in GoCare."
        />

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label="Icon name" error={errors.iconName?.message}>
            <input
              {...register("iconName")}
              placeholder="e.g. medication"
              className={inputClass(Boolean(errors.iconName))}
            />
          </Field>

          <Field label="Sort order" error={errors.sortOrder?.message}>
            <input
              type="number"
              min={0}
              {...register("sortOrder", { valueAsNumber: true })}
              className={inputClass(Boolean(errors.sortOrder))}
            />
            <p className="mt-1 text-xs text-slate-400">
              Lower numbers appear first.
            </p>
          </Field>
        </div>

        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
          <input
            type="checkbox"
            {...register("isActive")}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600"
          />
          <span>
            <span className="block text-sm font-semibold text-slate-800">
              Active category
            </span>
            <span className="mt-0.5 block text-xs text-slate-500">
              Show this category in the GoCare app.
            </span>
          </span>
        </label>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/medicines/categories")}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft size={17} />
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {isSubmitting ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {isEdit ? "Save changes" : "Create category"}
        </button>
      </div>
    </form>
  );
}

function SectionHeader({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  );
}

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
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
        {required ? <span className="ml-1 text-red-500">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : null}
    </div>
  );
}

function inputClass(hasError: boolean) {
  return `h-11 w-full rounded-lg border bg-white px-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 ${
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
      : "border-slate-200 focus:border-blue-500 focus:ring-blue-100"
  }`;
}
