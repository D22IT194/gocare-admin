"use client";

import { useEffect, useMemo, useState } from "react";

import {
  ArrowLeft,
  ExternalLink,
  Link2,
  Loader2,
  Save,
} from "lucide-react";

import { toast } from "sonner";

import type { MedicalEquipment } from "../types/medical-equipment";
import type { MedicalEquipmentFormValues } from "../schemas/medical-equipment-schema";
import { medicalEquipmentSchema } from "../schemas/medical-equipment-schema";
import { getActiveEquipmentCategories } from "../services/equipment-category-service";
import type { EquipmentCategory } from "../types/equipment-category";
import { StringListInput } from "./string-list-input";
import { EquipmentImageUpload } from "./equipment-image-upload";
import { PublishingSection } from "@/components/common/publishing-section";
import { toDateTimeLocalString } from "@/components/common/publish-date-picker";

type Props = {
  mode: "create" | "edit";
  initialData?: MedicalEquipment | null;
  onSubmit: (values: MedicalEquipmentFormValues) => Promise<void>;
  onCancel: () => void;
  submitting?: boolean;
};

const DEFAULT_VALUES: MedicalEquipmentFormValues = {
  name: "",
  category: "",
  brand: "",
  description: "",
  features: [],
  usageInstructions: [],
  considerations: [],
  imageUrl: "",
  affiliateUrl: "",
  affiliateLabel: "",
  isFeatured: false,
  isSponsored: false,
  isActive: true,
  publishedAt: toDateTimeLocalString(new Date()),
};

export function EquipmentForm({
  mode,
  initialData,
  onSubmit,
  onCancel,
  submitting = false,
}: Props) {
  const [categories, setCategories] = useState<EquipmentCategory[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoryError, setCategoryError] = useState<string | null>(null);
  const [values, setValues] =
    useState<MedicalEquipmentFormValues>(DEFAULT_VALUES);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (mode === "edit" && initialData) {
      setValues({
        name: initialData.name ?? "",
        category: initialData.category ?? "",
        brand: initialData.brand ?? "",
        description: initialData.description ?? "",
        features: initialData.features ?? [],
        usageInstructions: initialData.usageInstructions ?? [],
        considerations: initialData.considerations ?? [],
        imageUrl: initialData.imageUrl ?? "",
        affiliateUrl: initialData.affiliateUrl ?? "",
        affiliateLabel: initialData.affiliateLabel ?? "",
        isFeatured: initialData.isFeatured ?? false,
        isSponsored: initialData.isSponsored ?? false,
        isActive: initialData.isActive ?? true,
        publishedAt: toDateTimeLocalString(
          initialData.publishedAt || (initialData as unknown as Record<string, unknown>).createdAt as string,
        ),
      });
    }

    if (mode === "create") {
      setValues(DEFAULT_VALUES);
    }
  }, [mode, initialData]);

  useEffect(() => {
    let mounted = true;

    async function loadCategories() {
      try {
        setCategoriesLoading(true);
        setCategoryError(null);
        const data = await getActiveEquipmentCategories();
        if (!mounted) {
          return;
        }
        setCategories(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load equipment categories:", error);
        if (!mounted) {
          return;
        }
        setCategoryError(
          error instanceof Error
            ? error.message
            : "Unable to load equipment categories.",
        );
      } finally {
        if (mounted) {
          setCategoriesLoading(false);
        }
      }
    }

    void loadCategories();

    return () => {
      mounted = false;
    };
  }, []);

  const categoryOptions = useMemo(() => {
    const options = [...categories];

    if (
      values.category &&
      !options.some((category) => category.name === values.category)
    ) {
      options.unshift({
        id: "__current__",
        name: values.category,
        slug: values.category.toLowerCase().replace(/\s+/g, "-"),
        description: null,
        imageUrl: null,
        isActive: true,
        sortOrder: 0,
        createdAt: null,
        updatedAt: null,
      });
    }

    return options;
  }, [categories, values.category]);

  function updateField<K extends keyof MedicalEquipmentFormValues>(
    field: K,
    value: MedicalEquipmentFormValues[K],
  ) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));

    setErrors((current) => {
      if (!current[field]) {
        return current;
      }

      const next = { ...current };
      delete next[field];
      return next;
    });
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});

    const result = medicalEquipmentSchema.safeParse(values);

    if (!result.success) {
      const fieldErrors: Record<string, string> = {};

      for (const issue of result.error.issues) {
        const field = issue.path[0];
        if (typeof field === "string") {
          fieldErrors[field] = issue.message;
        }
      }

      setErrors(fieldErrors);
      toast.error("Please fix the highlighted fields.");
      return;
    }

    try {
      await onSubmit(result.data);
    } catch (error) {
      console.error("Medical equipment form submit error:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save medical equipment.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Basic information"
          description="Name, category, and the details users will see first."
        />

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label="Equipment name" required error={errors.name}>
            <input
              value={values.name}
              onChange={(event) => updateField("name", event.target.value)}
              placeholder="e.g. Digital Blood Pressure Monitor"
              className={inputClass(Boolean(errors.name))}
            />
          </Field>

          <Field label="Brand" error={errors.brand}>
            <input
              value={values.brand}
              onChange={(event) => updateField("brand", event.target.value)}
              placeholder="e.g. Omron"
              className={inputClass(Boolean(errors.brand))}
            />
          </Field>

          <Field label="Category" required error={errors.category}>
            <select
              value={values.category}
              onChange={(event) => updateField("category", event.target.value)}
              disabled={categoriesLoading || submitting}
              className={inputClass(Boolean(errors.category))}
            >
              <option value="">
                {categoriesLoading
                  ? "Loading categories..."
                  : "Select category"}
              </option>
              {categoryOptions.map((category) => (
                <option key={category.id} value={category.name}>
                  {category.name}
                  {!category.isActive ? " (Inactive)" : ""}
                </option>
              ))}
            </select>
            {categoryError && (
              <p className="mt-1 text-xs text-red-600">{categoryError}</p>
            )}
          </Field>
        </div>

<div className="mt-5">
  <Field label="Description" required error={errors.description}>
    <textarea
      value={values.description}
      onChange={(event) => updateField("description", event.target.value)}
      rows={4}
      placeholder="Describe this medical equipment..."
      className={`${inputClass(Boolean(errors.description))} resize-y py-3 min-h-[7.5rem] max-h-[11.5rem] w-full`}
    />
  </Field>
</div>

      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Equipment image"
          description="Upload from storage or paste an image URL."
        />
        <div className="mt-5">
          <EquipmentImageUpload
            value={values.imageUrl ?? ""}
            label="Product photo"
            description="Upload from storage or paste an image URL."
            onChange={(value) => updateField("imageUrl", value)}
            disabled={submitting}
          />
          {errors.imageUrl && (
            <p className="mt-2 text-xs font-medium text-red-600">
              {errors.imageUrl}
            </p>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-blue-200 bg-blue-50/40 p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Affiliate product link"
          description="External partner link for this equipment. Pricing is not managed here."
        />

        <div className="mt-5 grid gap-5 md:grid-cols-2">
          <Field
            label="Affiliate link"
            error={errors.affiliateUrl}
            className="md:col-span-2"
          >
            <div className="relative">
              <Link2
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="url"
                value={values.affiliateUrl ?? ""}
                onChange={(event) =>
                  updateField("affiliateUrl", event.target.value)
                }
                placeholder="https://example.com/product?affiliate=..."
                className={`${inputClass(Boolean(errors.affiliateUrl))} pl-9`}
              />
            </div>
            <p className="mt-2 flex items-start gap-2 text-xs text-slate-500">
              <ExternalLink size={14} className="mt-0.5 shrink-0" />
              Users can open this link to visit the partner product page.
            </p>
          </Field>

          <Field label="Button label" error={errors.affiliateLabel}>
            <input
              value={values.affiliateLabel ?? ""}
              onChange={(event) =>
                updateField("affiliateLabel", event.target.value)
              }
              placeholder="e.g. Buy on Amazon"
              className={inputClass(Boolean(errors.affiliateLabel))}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Features"
          description="Key capabilities users should know about."
        />
        <div className="mt-5">
          <StringListInput
            label="Equipment features"
            values={values.features ?? []}
            onChange={(nextValues) => updateField("features", nextValues)}
            placeholder="Enter a feature"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Usage instructions"
          description="How users should safely use this equipment."
        />
        <div className="mt-5">
          <StringListInput
            label="Usage instructions"
            values={values.usageInstructions ?? []}
            onChange={(nextValues) =>
              updateField("usageInstructions", nextValues)
            }
            placeholder="Enter a usage step"
          />
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Considerations & precautions"
          description="Warnings and things to keep in mind."
        />
        <div className="mt-5">
          <StringListInput
            label="Considerations"
            values={values.considerations ?? []}
            onChange={(nextValues) =>
              updateField("considerations", nextValues)
            }
            placeholder="Enter a precaution"
          />
        </div>
      </section>

      {/* PUBLISHING & VISIBILITY */}

      <PublishingSection
        publishedAt={values.publishedAt}
        isActive={values.isActive}
        isFeatured={values.isFeatured}
        isSponsored={values.isSponsored}
        onPublishedAtChange={(val) => updateField("publishedAt", val)}
        onActiveChange={(active) => updateField("isActive", active)}
        onFeaturedChange={(feat) => updateField("isFeatured", feat)}
        onSponsoredChange={(spon) => updateField("isSponsored", spon)}
        showFeatured
        showSponsored
        title="Equipment Publishing & Scheduling"
        description="Choose whether to publish this medical equipment immediately, schedule for a future release date & time, or save as draft."
        error={errors.publishedAt}
      />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <ArrowLeft size={17} />
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 size={17} className="animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save size={17} />
              {mode === "create" ? "Create equipment" : "Save changes"}
            </>
          )}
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
  className,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
      </label>
      {children}
      {error && (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      )}
    </div>
  );
}

function inputClass(hasError: boolean) {
  return `h-11 w-full rounded-lg border bg-white px-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:ring-2 ${
    hasError
      ? "border-red-300 focus:border-red-500 focus:ring-red-100"
      : "border-slate-200 focus:border-blue-500 focus:ring-blue-100"
  }`;
}

function ToggleCard({
  title,
  description,
  checked,
  onChange,
  disabled,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
        checked
          ? "border-blue-200 bg-blue-50"
          : "border-slate-200 bg-white hover:bg-slate-50"
      } ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        disabled={disabled}
        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
      />
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-slate-800">
          {title}
        </span>
        <span className="mt-0.5 block text-xs leading-5 text-slate-500">
          {description}
        </span>
      </span>
    </label>
  );
}
