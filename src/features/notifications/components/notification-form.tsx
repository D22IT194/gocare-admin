"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  ExternalLink,
  Film,
  Loader2,
  Paperclip,
  Save,
  ShoppingBag,
  Smartphone,
} from "lucide-react";
import { toast } from "sonner";

import {
  createNotification,
  updateNotification,
} from "../services/notification-service";
import {
  notificationSchema,
  type NotificationFormValues,
} from "../schemas/notification-schema";
import {
  NOTIFICATION_AUDIENCES,
  NOTIFICATION_TYPE_LABELS,
  type AdminNotification,
} from "../types/notification";
import { useNotificationTypes } from "../hooks/use-notification-types";

import { NotificationImageUpload } from "./notification-image-upload";
import { NotificationVideoUpload } from "./notification-video-upload";
import { NotificationAttachmentPicker } from "./notification-attachment-picker";
import { NotificationAffiliateSection } from "./notification-affiliate-section";
import { PublishingSection } from "@/components/common/publishing-section";
import { toDateTimeLocalString } from "@/components/common/publish-date-picker";

type Props = {
  notification?: AdminNotification;
};

function buildDefaultValues(
  notification?: AdminNotification,
): NotificationFormValues {
  return {
    title: notification?.title ?? "",
    message: notification?.message ?? "",
    type: notification?.type ?? "general",
    typeName: notification?.typeName ?? "General",
    typeIcon: notification?.typeIcon ?? "bell",
    typeColor: notification?.typeColor ?? "blue",
    imageUrl: notification?.imageUrl ?? "",
    videoUrl: notification?.videoUrl ?? "",
    affiliateProduct: notification?.affiliateProduct
      ? {
          title: notification.affiliateProduct.title ?? "",
          description: notification.affiliateProduct.description ?? "",
          imageUrl: notification.affiliateProduct.imageUrl ?? "",
          productUrl: notification.affiliateProduct.productUrl ?? "",
          affiliateUrl: notification.affiliateProduct.affiliateUrl ?? "",
          buttonText: notification.affiliateProduct.buttonText ?? "Buy Now",
          price: notification.affiliateProduct.price ?? "",
          isActive: notification.affiliateProduct.isActive ?? true,
        }
      : null,
    attachment: notification?.attachment
      ? {
          type: notification.attachment.type,
          id: notification.attachment.id ?? "",
          title: notification.attachment.title ?? "",
          subtitle: notification.attachment.subtitle ?? "",
          imageUrl: notification.attachment.imageUrl ?? "",
          url: notification.attachment.url ?? "",
          version: notification.attachment.version ?? "",
          actionText: notification.attachment.actionText ?? "",
        }
      : null,
    targetId: notification?.targetId ?? "",
    audience: notification?.audience ?? "all",
    isActive: notification?.isActive ?? true,
    publishedAt: toDateTimeLocalString(
      notification?.publishedAt || notification?.createdAt,
    ),
  };
}

export function NotificationForm({ notification }: Props) {
  const router = useRouter();
  const isEdit = Boolean(notification);
  const [submitting, setSubmitting] = useState(false);

  const { types: dynamicTypes, loading: loadingTypes } =
    useNotificationTypes(true);

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<NotificationFormValues>({
    resolver: zodResolver(notificationSchema),
    defaultValues: buildDefaultValues(notification),
  });

  useEffect(() => {
    if (!notification) return;
    reset(buildDefaultValues(notification));
  }, [notification, reset]);

  const watchedTitle = watch("title");
  const watchedMessage = watch("message");
  const watchedType = watch("type");
  const watchedImageUrl = watch("imageUrl");
  const watchedVideoUrl = watch("videoUrl");
  const watchedAttachment = watch("attachment");
  const watchedAffiliate = watch("affiliateProduct");

  const handleTypeChange = (selectedCode: string) => {
    const matched = dynamicTypes.find((t) => t.code === selectedCode);
    setValue("type", selectedCode, { shouldValidate: true, shouldDirty: true });
    if (matched) {
      setValue("typeName", matched.name);
      setValue("typeIcon", matched.icon || "");
      setValue("typeColor", matched.color || "");
    } else {
      setValue(
        "typeName",
        NOTIFICATION_TYPE_LABELS[selectedCode] ?? selectedCode,
      );
    }
  };

  async function onSubmit(values: NotificationFormValues) {
    try {
      setSubmitting(true);

      if (isEdit && notification) {
        await updateNotification(notification.id, values);
        toast.success("Notification updated.");
      } else {
        await createNotification(values);
        toast.success("Notification created and sent to app users.");
      }

      router.push("/notifications");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to save notification.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit((data) => {
        void onSubmit(data);
      })}
      className="space-y-6"
    >
      {/* ================================================ */}
      {/* BASIC CONTENT                                    */}
      {/* ================================================ */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Notification details"
          description="Headline and message shown to GoCare mobile app users."
        />

        <div className="mt-6">
          <Field label="Notification title" required error={errors.title?.message}>
            <input
              {...register("title")}
              placeholder="e.g. New Blog: Managing High Blood Pressure"
              className={inputClass(Boolean(errors.title))}
            />
          </Field>
        </div>

        <div className="mt-5">
          <Field label="Message body" required error={errors.message?.message}>
            <textarea
              {...register("message")}
              rows={4}
              placeholder="Write the full announcement, health alert, or update details..."
              className={`${inputClass(Boolean(errors.message))} h-auto py-3`}
            />
          </Field>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {/* DYNAMIC NOTIFICATION TYPE */}
          <Field label="Notification type" required error={errors.type?.message}>
            <select
              value={watchedType}
              onChange={(e) => handleTypeChange(e.target.value)}
              className={inputClass(false)}
            >
              {loadingTypes ? (
                <option value="general">Loading types...</option>
              ) : dynamicTypes.length > 0 ? (
                dynamicTypes.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.name} ({item.code})
                  </option>
                ))
              ) : (
                Object.entries(NOTIFICATION_TYPE_LABELS).map(([code, label]) => (
                  <option key={code} value={code}>
                    {label}
                  </option>
                ))
              )}
            </select>
          </Field>

          {/* AUDIENCE */}
          <Field label="Target audience" required error={errors.audience?.message}>
            <select {...register("audience")} className={inputClass(false)}>
              {NOTIFICATION_AUDIENCES.map((item) => (
                <option key={item} value={item}>
                  {item === "all"
                    ? "All Users"
                    : item === "android"
                      ? "Android Users Only"
                      : "iOS Users Only"}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </section>

      {/* ================================================ */}
      {/* MEDIA: PHOTO & VIDEO                             */}
      {/* ================================================ */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Media attachments (photo & video)"
          description="Attach banner photos or video links/uploads to make notifications richer."
        />

        <div className="mt-6 space-y-6">
          {/* PHOTO UPLOAD */}
          <Controller
            name="imageUrl"
            control={control}
            render={({ field }) => (
              <NotificationImageUpload
                value={field.value ?? ""}
                onChange={(val) => field.onChange(val)}
                disabled={submitting}
                label="Notification banner image"
                description="Upload an image from device or paste an external image URL."
              />
            )}
          />

          <hr className="border-slate-100" />

          {/* VIDEO UPLOAD */}
          <Controller
            name="videoUrl"
            control={control}
            render={({ field }) => (
              <NotificationVideoUpload
                value={field.value ?? ""}
                onChange={(val) => field.onChange(val)}
                disabled={submitting}
                label="Notification video"
                description="Upload a video file from device or paste a video link (MP4, YouTube)."
              />
            )}
          />
        </div>
      </section>

      {/* ================================================ */}
      {/* CONTENT ATTACHMENT / DEEP LINK                   */}
      {/* ================================================ */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="App content attachment"
          description="Link this notification directly to a Blog, First Aid guide, Medicine, Doctor, Facility, or new app update."
        />

        <div className="mt-6">
          <Controller
            name="attachment"
            control={control}
            render={({ field }) => (
              <NotificationAttachmentPicker
                value={field.value}
                onChange={(val) => {
                  field.onChange(val);
                  if (val?.id) {
                    setValue("targetId", val.id);
                  }
                }}
                disabled={submitting}
              />
            )}
          />
        </div>
      </section>

      {/* ================================================ */}
      {/* AFFILIATE PRODUCT / CTA                          */}
      {/* ================================================ */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <SectionHeader
          title="Affiliate product & promotions"
          description="Add a call-to-action button or purchase card for medical supplies, equipment, or medicines."
        />

        <div className="mt-6">
          <Controller
            name="affiliateProduct"
            control={control}
            render={({ field }) => (
              <NotificationAffiliateSection
                value={field.value}
                onChange={(val) => field.onChange(val)}
                disabled={submitting}
              />
            )}
          />
        </div>
      </section>

      {/* ================================================ */}
      {/* PUBLISHING & RELEASE                             */}
      {/* ================================================ */}
      <Controller
        name="publishedAt"
        control={control}
        render={({ field: pubField }) => (
          <Controller
            name="isActive"
            control={control}
            render={({ field: activeField }) => (
              <PublishingSection
                publishedAt={pubField.value}
                isActive={activeField.value}
                onPublishedAtChange={(val) => pubField.onChange(val)}
                onActiveChange={(val) => activeField.onChange(val)}
                title="Notification Publishing & Scheduling"
                description="Choose whether to broadcast this notification immediately, schedule for a future release date & time, or save as draft."
                disabled={submitting}
                error={errors.publishedAt?.message}
              />
            )}
          />
        )}
      />

      {/* ================================================ */}
      {/* MOBILE APP LIVE PREVIEW                          */}
      {/* ================================================ */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-4 flex items-center gap-2 text-slate-800">
          <Smartphone size={18} className="text-blue-600" />
          <h2 className="text-base font-semibold">User app preview</h2>
        </div>

        <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
          {watchedImageUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={watchedImageUrl}
              alt="Preview"
              className="aspect-video w-full object-cover"
            />
          ) : null}

          <div className="p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                {NOTIFICATION_TYPE_LABELS[watchedType] ?? watchedType}
              </span>
              <span className="text-[11px] text-slate-400">Just now</span>
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                {watchedTitle || "Notification Title"}
              </h3>
              <p className="mt-1 text-xs leading-5 text-slate-600">
                {watchedMessage || "Your notification message will appear here..."}
              </p>
            </div>

            {watchedVideoUrl ? (
              <div className="flex items-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700">
                <Film size={15} />
                <span className="truncate">Attached video ready to play</span>
              </div>
            ) : null}

            {watchedAttachment && watchedAttachment.type !== "none" ? (
              <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs">
                <div className="flex items-center gap-2">
                  <Paperclip size={14} className="text-slate-500" />
                  <span className="font-semibold text-slate-800">
                    {watchedAttachment.title || watchedAttachment.type}
                  </span>
                </div>
                <span className="font-medium text-blue-600">
                  {watchedAttachment.actionText || "View"} →
                </span>
              </div>
            ) : null}

            {watchedAffiliate ? (
              <div className="overflow-hidden rounded-xl border border-amber-200 bg-amber-50/50 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-amber-800">
                    {watchedAffiliate.title || "Featured Offer"}
                  </span>
                  {watchedAffiliate.price ? (
                    <span className="text-[11px] font-bold text-emerald-700">
                      {watchedAffiliate.price}
                    </span>
                  ) : null}
                </div>
                {watchedAffiliate.description ? (
                  <p className="mt-1 text-[11px] text-slate-600">
                    {watchedAffiliate.description}
                  </p>
                ) : null}
                <button
                  type="button"
                  className="mt-2 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white"
                >
                  <ShoppingBag size={13} />
                  {watchedAffiliate.buttonText || "Buy Now"}
                  <ExternalLink size={12} />
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {/* ================================================ */}
      {/* FORM ACTIONS                                     */}
      {/* ================================================ */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          disabled={submitting}
          onClick={() => router.push("/notifications")}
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
          {isEdit ? "Save changes" : "Send notification"}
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

