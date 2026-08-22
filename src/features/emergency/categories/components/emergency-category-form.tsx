"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save } from "lucide-react";

import { useDialog } from "@/components/providers/dialog-provider";
import { toast } from "sonner";
import { EquipmentImageUpload } from "@/features/medical-equipment/components/equipment-image-upload";

import { emergencyCategorySchema } from "../schemas/emergency-category-schema";
import type { EmergencyCategoryFormValues } from "../schemas/emergency-category-schema";
import type { EmergencyCategory } from "../types/emergency-category";
import {
  createEmergencyCategory,
  updateEmergencyCategory,
} from "../services/emergency-category-service";

type Props = {
  category?: EmergencyCategory;
};

export function EmergencyCategoryForm({ category }: Props) {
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
  } = useForm<EmergencyCategoryFormValues>({
    resolver: zodResolver(emergencyCategorySchema),
    defaultValues: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      description: category?.description ?? "",
      icon: category?.icon ?? "🚨",
      imageUrl: category?.imageUrl ?? "",
      color: category?.color ?? "#DC2626",
      priority: category?.priority ?? 0,
      isActive: category?.isActive ?? true,
    },
  });

  const name = watch("name");
  const imageUrl = watch("imageUrl");
  const color = watch("color");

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
      icon: category.icon ?? "🚨",
      imageUrl: category.imageUrl ?? "",
      color: category.color ?? "#DC2626",
      priority: category.priority ?? 0,
      isActive: category.isActive,
    });
  }, [category, reset]);

  async function onSubmit(data: EmergencyCategoryFormValues) {
    try {
      if (category) {
        await updateEmergencyCategory(category.id, data);
        toast.success("Emergency category updated successfully.");
      } else {
        await createEmergencyCategory(data);
        toast.success("Emergency category created successfully.");
      }

      router.push("/emergency/categories");
      router.refresh();
    } catch (error) {
      console.error("Failed to save emergency category:", error);
      const msg =
        error instanceof Error
          ? error.message
          : "Unable to save category.";
      toast.error(msg);
      await alert({
        title: "Unable to save category",
        description: msg,
        variant: "danger",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Basic information"
          description="Name and slug used to group emergency contacts."
        />

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Name" required error={errors.name?.message}>
            <input
              {...register("name")}
              placeholder="e.g. Medical Emergency"
              className={inputClass(Boolean(errors.name))}
            />
          </Field>

          <Field label="Slug" required error={errors.slug?.message}>
            <input
              {...register("slug")}
              placeholder="medical-emergency"
              className={inputClass(Boolean(errors.slug))}
            />
          </Field>
        </div>

        <div className="mt-5">
          <Field label="Description" error={errors.description?.message}>
            <textarea
              {...register("description")}
              rows={4}
              placeholder="Describe the type of emergency..."
              className={`${inputClass(Boolean(errors.description))} resize-y py-3`}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Appearance"
          description="Icon, color, and sort order in the app."
        />

        <div className="mt-6 grid gap-5 sm:grid-cols-3">
          <Field label="Icon" required error={errors.icon?.message}>
            <input
              {...register("icon")}
              placeholder="🚑"
              className={inputClass(Boolean(errors.icon))}
            />
          </Field>

          <Field label="Color" error={errors.color?.message}>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={isHexColor(color) ? color : "#DC2626"}
                onChange={(event) =>
                  setValue("color", event.target.value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
                className="h-11 w-12 cursor-pointer rounded-lg border border-slate-200 bg-white p-1"
              />
              <input
                {...register("color")}
                placeholder="#DC2626"
                className={inputClass(Boolean(errors.color))}
              />
            </div>
          </Field>

          <Field label="Priority" error={errors.priority?.message}>
            <input
              type="number"
              min={0}
              {...register("priority", { valueAsNumber: true })}
              className={inputClass(Boolean(errors.priority))}
            />
            <p className="mt-1 text-xs text-slate-400">
              Lower numbers appear first.
            </p>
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
            folder="emergency-categories"
            disabled={isSubmitting}
            onChange={(value) =>
              setValue("imageUrl", value, {
                shouldDirty: true,
                shouldValidate: true,
              })
            }
          />
          {errors.imageUrl && (
            <p className="mt-2 text-xs font-medium text-red-600">
              {errors.imageUrl.message}
            </p>
          )}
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
          onClick={() => router.push("/emergency/categories")}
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
  return `h-11 w-full rounded-lg border bg-white px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:ring-2 ${
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
      : "border-slate-200 focus:border-blue-500 focus:ring-blue-100"
  }`;
}

function isHexColor(value?: string) {
  return Boolean(value && /^#[0-9A-Fa-f]{6}$/.test(value));
}
