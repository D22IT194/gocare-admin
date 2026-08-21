"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { EquipmentImageUpload } from "@/features/medical-equipment/components/equipment-image-upload";
import {
  createBlogCategory,
  updateBlogCategory,
} from "../services/blog-category-service";
import { blogCategorySchema } from "../schemas/blog-category-schema";
import type { BlogCategoryFormValues } from "../schemas/blog-category-schema";
import type { BlogCategory } from "../types/blog-category";

type Props = {
  category?: BlogCategory;
};

function createSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function BlogCategoryForm({ category }: Props) {
  const router = useRouter();
  const isEdit = Boolean(category);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<BlogCategoryFormValues>({
    resolver: zodResolver(blogCategorySchema),
    defaultValues: {
      name: category?.name ?? "",
      slug: category?.slug ?? "",
      description: category?.description ?? "",
      imageUrl: category?.imageUrl ?? "",
      isActive: category?.isActive ?? true,
    },
  });

  const currentSlug = watch("slug");
  const imageUrl = watch("imageUrl");

  useEffect(() => {
    if (!category) {
      return;
    }

    reset({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      imageUrl: category.imageUrl ?? "",
      isActive: category.isActive,
    });
  }, [category, reset]);

  function handleNameChange(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    setValue("name", value, { shouldDirty: true, shouldValidate: true });

    if (!isEdit || !currentSlug) {
      setValue("slug", createSlug(value), { shouldDirty: true });
    }
  }

  async function onSubmit(values: BlogCategoryFormValues) {
    try {
      setSubmitting(true);
      if (isEdit && category) {
        await updateBlogCategory(category.id, values);
        toast.success("Blog category updated.");
      } else {
        await createBlogCategory(values);
        toast.success("Blog category created.");
      }
      router.push("/content/blogs/categories");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save blog category.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Category information"
          description="Name and slug used when publishing blog articles."
        />
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Category name" required error={errors.name?.message}>
            <input
              {...register("name")}
              onChange={handleNameChange}
              placeholder="e.g. Health"
              className={inputClass(Boolean(errors.name))}
            />
          </Field>
          <Field label="Slug" required error={errors.slug?.message}>
            <input
              {...register("slug")}
              placeholder="e.g. health"
              className={inputClass(Boolean(errors.slug))}
            />
          </Field>
        </div>
        <div className="mt-5">
          <Field label="Description" error={errors.description?.message}>
            <textarea
              {...register("description")}
              rows={4}
              placeholder="Describe what this category contains..."
              className={`${inputClass(Boolean(errors.description))} h-auto py-3`}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Appearance"
          description="Paste an image URL or upload a photo from this device."
        />
        <div className="mt-6">
          <EquipmentImageUpload
            value={imageUrl ?? ""}
            label="Category photo"
            description="Shown on the category list and in the app."
            folder="blog-categories"
            disabled={submitting}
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
              Active categories can be selected when creating or editing blogs.
            </span>
          </span>
        </label>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={submitting}
          onClick={() => router.push("/content/blogs/categories")}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <ArrowLeft size={16} />
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? (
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
  required,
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
  return `h-11 w-full rounded-xl border bg-white px-3.5 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:ring-2 ${
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
      : "border-slate-200 focus:border-blue-500 focus:ring-blue-100"
  }`;
}
