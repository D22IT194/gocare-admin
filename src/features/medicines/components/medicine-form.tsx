"use client";

import { useState } from "react";

import { ArrowLeft, ExternalLink, Link as LinkIcon, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import { useRouter } from "next/navigation";

import { useForm } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import {
  medicineSchema,
  type MedicineFormValues,
} from "../schemas/medicine-schema";

import type { Medicine } from "../types/medicine";

import { EquipmentImageUpload } from "@/features/medical-equipment/components/equipment-image-upload";
import { PublishingSection } from "@/components/common/publishing-section";
import { toDateTimeLocalString } from "@/components/common/publish-date-picker";

import { createMedicine, updateMedicine } from "../services/medicine-service";

import { useMedicineCategories } from "../categories/hooks/use-medicine-categories";


const inputClass =
  "w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

type MedicineFormProps = {
  medicine?: Medicine;
};

export function MedicineForm({ medicine }: MedicineFormProps) {
  const router = useRouter();

  const isEdit = Boolean(medicine);

  const { categories } = useMedicineCategories();

  const [saving, setSaving] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<MedicineFormValues>({
    resolver: zodResolver(medicineSchema),

    defaultValues: {
      name: medicine?.name ?? "",

      genericName: medicine?.genericName ?? "",

      categoryId: medicine?.categoryId ?? "",

      description: medicine?.description ?? "",

      uses: medicine?.uses ?? [],

      precautions: medicine?.precautions ?? [],

      sideEffects: medicine?.sideEffects ?? [],

      interactions: medicine?.interactions ?? [],

      storage: medicine?.storage ?? "",

      howItWorks: medicine?.howItWorks ?? "",

      imageUrl: medicine?.imageUrl ?? "",

      isFeatured: medicine?.isFeatured ?? false,

      isActive: medicine?.isActive ?? true,

      affiliateUrl: medicine?.affiliateUrl ?? "",

      affiliateLabel: medicine?.affiliateLabel ?? "",
      publishedAt: toDateTimeLocalString(
        (medicine as unknown as Record<string, unknown>)?.publishedAt as string ||
          (medicine as unknown as Record<string, unknown>)?.createdAt as string,
      ),
    },
  });

  const imageUrl = watch("imageUrl");

  async function onSubmit(values: MedicineFormValues) {
    try {
      setSaving(true);
      setError(null);

      if (isEdit && medicine) {
        await updateMedicine(medicine.id, values);
        toast.success("Medicine updated successfully.");
        router.push(`/medicines/${medicine.id}`);
      } else {
        const response = await createMedicine(values);
        toast.success("Medicine created successfully.");
        router.push(`/medicines/${response.data.id}`);
      }

      router.refresh();
    } catch (error) {
      console.error("Failed to save medicine:", error);
      const msg =
        error instanceof Error ? error.message : "Unable to save medicine.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  }

  function SectionHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <div>
      <h2 className="text-base font-semibold text-slate-900">{title}</h2>

      {description && (
        <p className="mt-1 text-sm text-slate-500">{description}</p>
      )}
    </div>
  );
}

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* BASIC INFORMATION */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <SectionHeader
          title="Basic information"
          description="Enter the basic information users will see about this medicine."
        />

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field label="Medicine name" required error={errors.name?.message}>
            <input
              {...register("name")}
              placeholder="e.g. Paracetamol"
              className={inputClass}
            />
          </Field>

          <Field
            label="Generic name"
            required
            error={errors.genericName?.message}
          >
            <input
              {...register("genericName")}
              placeholder="e.g. Acetaminophen"
              className={inputClass}
            />
          </Field>

          <Field label="Category" required error={errors.categoryId?.message}>
            <select {...register("categoryId")} className={inputClass}>
              <option value="">Select category</option>

              {(categories ?? []).map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>

          <Field
            label="Description"
            required
            error={errors.description?.message}
            className="md:col-span-2"
          >
            <textarea
              {...register("description")}
              rows={4}
              placeholder="Short, easy-to-understand medicine description..."
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      {/* MEDICINE INFORMATION */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <SectionHeader
          title="Medicine information"
          description="Provide educational information about the medicine."
        />

        <div className="mt-6 space-y-5">
          <TextArea
            label="How it works"
            placeholder="Explain how this medicine works..."
            register={register("howItWorks")}
          />

          <StringListField
            label="Uses"
            value={watch("uses")}
            onChange={(value) => setValue("uses", value)}
            placeholder="e.g. Used for fever"
          />

          <StringListField
            label="Precautions"
            value={watch("precautions")}
            onChange={(value) => setValue("precautions", value)}
            placeholder="e.g. Use only as directed"
          />

          <StringListField
            label="Side effects"
            value={watch("sideEffects")}
            onChange={(value) => setValue("sideEffects", value)}
            placeholder="e.g. Nausea"
          />

          <StringListField
            label="Interactions"
            value={watch("interactions")}
            onChange={(value) => setValue("interactions", value)}
            placeholder="e.g. May interact with certain medicines"
          />

          <TextArea
            label="Storage"
            placeholder="e.g. Store in a cool and dry place..."
            register={register("storage")}
          />
        </div>
      </section>

      {/* IMAGE */}

      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <SectionHeader
          title="Medicine image"
          description="Upload from storage or paste an image URL."
        />
        <div className="mt-5">
          <EquipmentImageUpload
            value={imageUrl ?? ""}
            label="Product photo"
            description="Upload from storage or paste an image URL."
            folder="medicines"
            disabled={saving}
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

      {/* SETTINGS / PUBLISHING */}

      <PublishingSection
        publishedAt={watch("publishedAt")}
        isActive={watch("isActive")}
        isFeatured={watch("isFeatured")}
        onPublishedAtChange={(val) =>
          setValue("publishedAt", val, {
            shouldDirty: true,
            shouldValidate: true,
          })
        }
        onActiveChange={(active) =>
          setValue("isActive", active, {
            shouldDirty: true,
          })
        }
        onFeaturedChange={(feat) =>
          setValue("isFeatured", feat, {
            shouldDirty: true,
          })
        }
        showFeatured
        title="Medicine Publishing & Scheduling"
        description="Choose whether to publish this medicine immediately, schedule for a future release date & time, or save as draft."
        error={errors.publishedAt?.message}
      />

      {/* AFFILIATE */}

      <section className="rounded-2xl border border-blue-200 bg-blue-50/40 p-6 shadow-sm">
        <SectionHeader
          title="Affiliate"
          description="Add the external affiliate link for this medicine. Pricing is not managed here."
        />

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <Field
            label="Affiliate link"
            error={errors.affiliateUrl?.message}
            className="md:col-span-2"
          >
            <div className="relative">
              <LinkIcon
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                {...register("affiliateUrl")}
                placeholder="https://example.com/product?affiliate=..."
                className={`${inputClass} pl-10`}
              />
            </div>
            <p className="mt-2 flex items-start gap-2 text-xs text-slate-500">
              <ExternalLink size={14} className="mt-0.5 shrink-0" />
              Users can open this link to visit the partner product page.
            </p>
          </Field>

          <Field label="Button label" error={errors.affiliateLabel?.message}>
            <input
              {...register("affiliateLabel")}
              placeholder="e.g. Buy on Amazon"
              className={inputClass}
            />
          </Field>
        </div>
      </section>

      {/* ACTIONS */}

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/medicines")}
          disabled={saving}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <ArrowLeft size={17} />
          Cancel
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {saving ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}
          {saving
            ? "Saving..."
            : isEdit
              ? "Save changes"
              : "Create medicine"}
        </button>
      </div>
    </form>
  );
}

function Field({
  label,
  required,
  error,
  children,
  className = "",
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}

        {required && <span className="ml-1 text-red-500">*</span>}
      </label>

      {children}

      {error && <p className="mt-1.5 text-xs text-red-600">{error}</p>}
    </div>
  );
}


function TextArea({
  label,
  placeholder,
  register,
}: {
  label: string;
  placeholder: string;
  register: ReturnType<
    (typeof import("react-hook-form"))["useForm"]
  >["register"] extends infer T
    ? any
    : never;
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <textarea
        {...register}
        rows={4}
        placeholder={placeholder}
        className={inputClass}
      />
    </div>
  );
}
function StringListField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder: string;
}) {
  function addItem() {
    onChange([...value, ""]);
  }

  function updateItem(index: number, text: string) {
    const next = [...value];

    next[index] = text;

    onChange(next);
  }

  function removeItem(index: number) {
    onChange(value.filter((_, i) => i !== index));
  }

  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      <div className="space-y-2">
        {value.map((item, index) => (
          <div key={index} className="flex gap-2">
            <input
              value={item}
              onChange={(event) => updateItem(index, event.target.value)}
              placeholder={placeholder}
              className={inputClass}
            />

            <button
              type="button"
              onClick={() => removeItem(index)}
              className="rounded-lg border border-slate-200 px-3 text-slate-500 hover:bg-red-50 hover:text-red-600"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={addItem}
        className="mt-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
      >
        + Add {label.toLowerCase()}
      </button>
    </div>
  );
}
function Toggle({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 p-4">
      <div>
        <p className="text-sm font-semibold text-slate-800">{label}</p>

        <p className="mt-1 text-xs text-slate-500">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 rounded-full transition ${
          checked ? "bg-blue-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white shadow transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </label>
  );
}
