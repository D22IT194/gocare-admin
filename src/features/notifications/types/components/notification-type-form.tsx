"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Loader2, Save } from "lucide-react";
import { toast } from "sonner";

import {
  createNotificationType,
  updateNotificationType,
} from "../../services/notification-type-service";
import {
  notificationTypeSchema,
  type NotificationTypeFormValues,
} from "../../schemas/notification-type-schema";
import type { NotificationTypeItem } from "../../types/notification-type";

type Props = {
  notificationType?: NotificationTypeItem;
};

const ICON_OPTIONS = [
  { value: "bell", label: "Bell (General)" },
  { value: "siren", label: "Siren (Emergency)" },
  { value: "calendar", label: "Calendar (Appointments)" },
  { value: "stethoscope", label: "Stethoscope (Doctor)" },
  { value: "hospital", label: "Hospital (Healthcare Facilities)" },
  { value: "heart", label: "Heart (Health)" },
  { value: "cross", label: "Medical Cross (First Aid)" },
  { value: "newspaper", label: "Newspaper (Blog & Articles)" },
  { value: "thumbsUp", label: "Thumbs Up (Recommendation)" },
  { value: "pill", label: "Pill (Medicines)" },
  { value: "package", label: "Package (Medical Equipment)" },
  { value: "sparkles", label: "Sparkles (New Feature / App Update)" },
  { value: "settings", label: "Settings (System)" },
];

const COLOR_OPTIONS = [
  { value: "blue", label: "Blue" },
  { value: "red", label: "Red" },
  { value: "purple", label: "Purple" },
  { value: "teal", label: "Teal" },
  { value: "indigo", label: "Indigo" },
  { value: "rose", label: "Rose" },
  { value: "emerald", label: "Emerald" },
  { value: "amber", label: "Amber" },
  { value: "cyan", label: "Cyan" },
  { value: "slate", label: "Slate / Gray" },
];

function createCode(value: string) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-zA-Z0-9\s-]/g, "")
    .replace(/\s+(.)/g, (_, c) => c.toUpperCase()) // camelCase
    .replace(/\s+/g, "");
}

export function NotificationTypeForm({ notificationType }: Props) {
  const router = useRouter();
  const isEdit = Boolean(notificationType);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<NotificationTypeFormValues>({
    resolver: zodResolver(notificationTypeSchema),
    defaultValues: {
      name: notificationType?.name ?? "",
      code: notificationType?.code ?? "",
      description: notificationType?.description ?? "",
      icon: notificationType?.icon ?? "bell",
      color: notificationType?.color ?? "blue",
      isActive: notificationType?.isActive ?? true,
    },
  });

  const currentCode = watch("code");

  useEffect(() => {
    if (!notificationType) return;
    reset({
      name: notificationType.name,
      code: notificationType.code,
      description: notificationType.description ?? "",
      icon: notificationType.icon ?? "bell",
      color: notificationType.color ?? "blue",
      isActive: notificationType.isActive,
    });
  }, [notificationType, reset]);

  function handleNameChange(event: React.ChangeEvent<HTMLInputElement>) {
    const value = event.target.value;
    setValue("name", value, { shouldDirty: true, shouldValidate: true });

    if (!isEdit || !currentCode) {
      setValue("code", createCode(value), { shouldDirty: true });
    }
  }

  async function onSubmit(values: NotificationTypeFormValues) {
    try {
      setSubmitting(true);
      if (isEdit && notificationType) {
        await updateNotificationType(notificationType.id, values);
        toast.success("Notification type updated.");
      } else {
        await createNotificationType(values);
        toast.success("Notification type created.");
      }
      router.push("/notifications/types");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save notification type.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Type information"
          description="Name and code used when categorizing notifications for GoCare users."
        />

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Type name" required error={errors.name?.message}>
            <input
              {...register("name")}
              onChange={handleNameChange}
              placeholder="e.g. Medicine or Health Blog"
              className={inputClass(Boolean(errors.name))}
            />
          </Field>

          <Field label="Code / Slug" required error={errors.code?.message}>
            <input
              {...register("code")}
              placeholder="e.g. medicine or healthBlog"
              className={inputClass(Boolean(errors.code))}
            />
          </Field>
        </div>

        <div className="mt-5">
          <Field label="Description" error={errors.description?.message}>
            <textarea
              {...register("description")}
              rows={3}
              placeholder="Describe what kind of notifications belong to this type..."
              className={`${inputClass(Boolean(errors.description))} h-auto py-3`}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Icon and badge color"
          description="Choose how this notification type is rendered across the admin panel and mobile app."
        />

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field label="Icon" error={errors.icon?.message}>
            <select {...register("icon")} className={inputClass(false)}>
              {ICON_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Badge color" error={errors.color?.message}>
            <select {...register("color")} className={inputClass(false)}>
              {COLOR_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </Field>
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
              Active type
            </span>
            <span className="mt-0.5 block text-xs text-slate-500">
              Active types can be selected when creating or filtering
              notifications.
            </span>
          </span>
        </label>
      </section>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={submitting}
          onClick={() => router.push("/notifications/types")}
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
          {isEdit ? "Save changes" : "Create type"}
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
