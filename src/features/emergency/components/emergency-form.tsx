"use client";

import { useEffect, useState } from "react";
import type { UseFormRegisterReturn } from "react-hook-form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Save } from "lucide-react";

import { useDialog } from "@/components/providers/dialog-provider";
import { EquipmentImageUpload } from "@/features/medical-equipment/components/equipment-image-upload";
import {
  toDateTimeLocalString,
} from "@/components/common/publish-date-picker";
import { PublishingSection } from "@/components/common/publishing-section";
import { toast } from "sonner";

import { emergencyContactSchema } from "../schemas/emergency-schema";
import type { EmergencyContactFormValues } from "../schemas/emergency-schema";
import type { EmergencyContact } from "../types/emergency";
import type { EmergencyCategory } from "../categories/types/emergency-category";
import { getEmergencyCategories } from "../categories/services/emergency-category-service";
import { createEmergency, updateEmergency } from "../services/emergency-service";

type Props = {
  emergency?: EmergencyContact;
  categories?: EmergencyCategory[];
};

export function EmergencyForm({
  emergency,
  categories: providedCategories,
}: Props) {
  const { alert } = useDialog();
  const router = useRouter();
  const isEdit = Boolean(emergency);

  const [categories, setCategories] = useState<EmergencyCategory[]>(
    providedCategories ?? [],
  );
  const [categoriesLoading, setCategoriesLoading] = useState(
    !providedCategories,
  );
  const [categoriesError, setCategoriesError] = useState<string | null>(null);

  useEffect(() => {
    if (Array.isArray(providedCategories)) {
      setCategories(providedCategories);
      setCategoriesLoading(false);
      setCategoriesError(null);
      return;
    }

    let cancelled = false;

    async function loadCategories() {
      try {
        setCategoriesLoading(true);
        setCategoriesError(null);
        const response = await getEmergencyCategories({
          active: true,
          page: 1,
        });
        if (cancelled) {
          return;
        }
        setCategories(Array.isArray(response?.items) ? response.items : []);
      } catch (error) {
        console.error("Failed to load emergency categories:", error);
        if (!cancelled) {
          setCategories([]);
          setCategoriesError(
            error instanceof Error
              ? error.message
              : "Unable to load emergency categories.",
          );
        }
      } finally {
        if (!cancelled) {
          setCategoriesLoading(false);
        }
      }
    }

    void loadCategories();

    return () => {
      cancelled = true;
    };
  }, [providedCategories]);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<EmergencyContactFormValues>({
    resolver: zodResolver(emergencyContactSchema),
    defaultValues: defaultFromEmergency(emergency),
  });

  const imageUrl = watch("imageUrl");

  useEffect(() => {
    if (!emergency) {
      return;
    }
    reset(defaultFromEmergency(emergency));
  }, [emergency, reset]);

  async function onSubmit(data: EmergencyContactFormValues) {
    try {
      if (emergency) {
        await updateEmergency(emergency.id, data);
        toast.success("Emergency contact updated successfully.");
      } else {
        await createEmergency(data);
        toast.success("Emergency contact created successfully.");
      }
      router.push("/emergency");
      router.refresh();
    } catch (error) {
      console.error("Failed to save emergency contact:", error);
      const msg =
        error instanceof Error
          ? error.message
          : "Unable to save emergency contact.";
      toast.error(msg);
      await alert({
        title: "Unable to save contact",
        description: msg,
        variant: "danger",
      });
    }
  }

  const categoryMissing =
    isEdit &&
    Boolean(emergency?.categoryId) &&
    !categoriesLoading &&
    !categories.some(
      (category) => String(category.id) === String(emergency?.categoryId),
    );

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Contact information"
          description="Name, category, and a short description of the service."
        />

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Name" required error={errors.name?.message}>
            <input
              {...register("name")}
              placeholder="e.g. Ambulance"
              className={inputClass(Boolean(errors.name))}
            />
          </Field>

          <Field label="Category" required error={errors.categoryId?.message}>
            <select
              {...register("categoryId")}
              disabled={categoriesLoading}
              className={`${inputClass(Boolean(errors.categoryId))} bg-white disabled:bg-slate-100`}
            >
              <option value="">
                {categoriesLoading
                  ? "Loading categories..."
                  : "Select category"}
              </option>
              {categoryMissing && emergency?.categoryId ? (
                <option value={emergency.categoryId}>
                  {emergency.categoryName || "Current category"} (inactive)
                </option>
              ) : null}
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.icon ? `${category.icon} ` : ""}
                  {category.name}
                </option>
              ))}
            </select>
            {categoryMissing ? (
              <p className="mt-2 text-xs text-amber-600">
                The current category is not in the active list.
              </p>
            ) : null}
            {categoriesError ? (
              <p className="mt-2 text-xs text-red-600">{categoriesError}</p>
            ) : null}
          </Field>
        </div>

        <div className="mt-5">
          <Field label="Description" error={errors.description?.message}>
            <textarea
              {...register("description")}
              rows={4}
              placeholder="Describe this emergency service..."
              className={`${inputClass(Boolean(errors.description))} resize-y py-3`}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Contact details"
          description="Phone numbers users can call in an emergency."
        />
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Phone number" required error={errors.phoneNumber?.message}>
            <input
              type="tel"
              {...register("phoneNumber")}
              placeholder="e.g. 108"
              className={inputClass(Boolean(errors.phoneNumber))}
            />
          </Field>
          <Field
            label="Alternate phone"
            error={errors.alternatePhoneNumber?.message}
          >
            <input
              type="tel"
              {...register("alternatePhoneNumber")}
              placeholder="Optional"
              className={inputClass(Boolean(errors.alternatePhoneNumber))}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Location & website"
          description="Optional address and web link."
        />
        <div className="mt-6 space-y-5">
          <Field label="Address" error={errors.address?.message}>
            <textarea
              {...register("address")}
              rows={3}
              placeholder="Emergency service address..."
              className={`${inputClass(Boolean(errors.address))} resize-y py-3`}
            />
          </Field>
          <Field label="Website" error={errors.websiteUrl?.message}>
            <input
              type="url"
              {...register("websiteUrl")}
              placeholder="https://example.com"
              className={inputClass(Boolean(errors.websiteUrl))}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Appearance"
          description="Add an image for the emergency service. Upload from storage or paste a URL."
        />

        <div className="mt-6">
          <Field label="Icon" required error={errors.icon?.message}>
            <input
              {...register("icon")}
              placeholder="🚑"
              className={inputClass(Boolean(errors.icon))}
            />
          </Field>
        </div>

        <div className="mt-5">
          <EquipmentImageUpload
            value={imageUrl ?? ""}
            label="Service image"
            description="Upload from storage or paste an image URL."
            folder="emergency-contacts"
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
          title="Availability & Priority"
          description="Helpline operational hours and display order."
        />

        <div className="mt-6 space-y-4">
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

          <ToggleCard
            title="Available 24×7"
            description="Emergency helpline is always available to call round the clock."
            registration={register("available24x7")}
          />
        </div>
      </section>

      {/* PUBLISHING & VISIBILITY */}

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
        title="Emergency Contact Publishing & Release"
        description="Choose whether to publish this emergency helpline immediately, schedule a future release date & time, or save as draft."
        error={errors.publishedAt?.message}
      />

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.push("/emergency")}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          <ArrowLeft size={17} />
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting || categoriesLoading}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
        >
          {isSubmitting ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <Save size={16} />
          )}
          {isEdit ? "Save changes" : "Create contact"}
        </button>
      </div>
    </form>
  );
}

function defaultFromEmergency(
  emergency?: EmergencyContact,
): EmergencyContactFormValues {
  return {
    name: emergency?.name ?? "",
    categoryId: emergency?.categoryId ?? "",
    phoneNumber: emergency?.phoneNumber ?? "",
    alternatePhoneNumber: emergency?.alternatePhoneNumber ?? "",
    description: emergency?.description ?? "",
    icon: emergency?.icon ?? "🚨",
    imageUrl: emergency?.imageUrl ?? "",
    address: emergency?.address ?? "",
    websiteUrl: emergency?.websiteUrl ?? "",
    available24x7: emergency?.available24x7 ?? true,
    isFeatured: emergency?.isFeatured ?? false,
    isActive: emergency?.isActive ?? true,
    priority: emergency?.priority ?? 0,
    publishedAt: toDateTimeLocalString(
      (emergency as unknown as Record<string, unknown>)?.publishedAt as string ||
        (emergency as unknown as Record<string, unknown>)?.createdAt as string,
    ),
  };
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

function ToggleCard({
  title,
  description,
  registration,
}: {
  title: string;
  description: string;
  registration: UseFormRegisterReturn;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 hover:bg-white">
      <input
        type="checkbox"
        {...registration}
        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-red-600"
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
