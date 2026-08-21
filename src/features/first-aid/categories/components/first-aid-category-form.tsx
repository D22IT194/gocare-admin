"use client";

import { useEffect, type ReactNode } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save } from "lucide-react";

import { useDialog } from "@/components/providers/dialog-provider";
import { EquipmentImageUpload } from "@/features/medical-equipment/components/equipment-image-upload";

import { firstAidCategorySchema } from "../schemas/first-aid-category-schema";
import type { FirstAidCategoryFormValues } from "../schemas/first-aid-category-schema";
import type { FirstAidCategory } from "../types/first-aid-category";
import {
  createFirstAidCategory,
  updateFirstAidCategory,
} from "../services/first-aid-category-service";

type Props = {
  category?: FirstAidCategory;
};

export function FirstAidCategoryForm({ category }: Props) {
  const { alert } = useDialog();
  const router = useRouter();
  const isEdit = Boolean(category);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FirstAidCategoryFormValues>({
    resolver: zodResolver(firstAidCategorySchema),
    defaultValues: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      description: category?.description ?? "",
      icon: category?.icon ?? "🩹",
      imageUrl: category?.imageUrl ?? "",
      isActive: category?.isActive ?? true,
    },
  });

  const name = watch("name");
  const imageUrl = watch("imageUrl");

  useEffect(() => {
    if (isEdit) {
      return;
    }

    const generatedSlug = name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    setValue("slug", generatedSlug);
  }, [name, isEdit, setValue]);

  useEffect(() => {
    if (!category) {
      return;
    }

    reset({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      icon: category.icon ?? "🩹",
      imageUrl: category.imageUrl ?? "",
      isActive: category.isActive,
    });
  }, [category, reset]);

  async function onSubmit(data: FirstAidCategoryFormValues) {
    try {
      if (category) {
        await updateFirstAidCategory(category.id, data);
      } else {
        await createFirstAidCategory(data);
      }

      router.push("/first-aid/categories");
      router.refresh();
    } catch (error) {
      console.error("Failed to save first aid category:", error);
      await alert({
        title: "Unable to save category",
        description:
          error instanceof Error
            ? error.message
            : "Unable to save category.",
        variant: "danger",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Category information"
          description="Name and slug used to group first aid guides."
        />

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Name" required error={errors.name?.message}>
            <input
              {...register("name")}
              placeholder="e.g. Burns"
              className={inputClass(Boolean(errors.name))}
            />
          </Field>
          <Field label="Slug" required error={errors.slug?.message}>
            <input
              {...register("slug")}
              placeholder="burns"
              className={inputClass(Boolean(errors.slug))}
            />
          </Field>
        </div>

        <div className="mt-5">
          <Field label="Description" error={errors.description?.message}>
            <textarea
              {...register("description")}
              rows={4}
              placeholder="Short description..."
              className={`${inputClass(Boolean(errors.description))} resize-y py-3`}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Appearance"
          description="Icon and image shown for this category."
        />
        <div className="mt-6">
          <Field label="Icon" error={errors.icon?.message}>
            <input
              {...register("icon")}
              placeholder="🩹"
              className={inputClass(Boolean(errors.icon))}
            />
          </Field>
        </div>
        <div className="mt-5">
          <EquipmentImageUpload
            value={imageUrl ?? ""}
            label="Category photo"
            description="Upload from storage or paste an image URL."
            folder="first-aid-categories"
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

      <section className="rounded-2xl border border-slate-200 bg-slate-50 p-5 shadow-sm sm:p-6">
        <label className="flex cursor-pointer items-start gap-3">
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
              Inactive categories are hidden from users.
            </span>
          </span>
        </label>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/first-aid/categories")}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft size={17} />
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Save size={16} />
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
  children: ReactNode;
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
  return `h-11 w-full rounded-lg border bg-white px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:ring-2 ${
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
      : "border-slate-200 focus:border-blue-500 focus:ring-blue-100"
  }`;
}
