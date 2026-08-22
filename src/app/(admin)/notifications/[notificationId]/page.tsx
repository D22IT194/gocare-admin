"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BellRing,
  CalendarDays,
  Edit3,
  ExternalLink,
  Film,
  Hash,
  Paperclip,
  PlayCircle,
  ShoppingBag,
  Sparkles,
  Users,
} from "lucide-react";

import { getNotification } from "@/features/notifications/services/notification-service";

import {
  getNotificationTypeLabel,
} from "@/features/notifications/types/notification";

import type {
  AdminNotification,
} from "@/features/notifications/types/notification";

export default function NotificationDetailPage() {
  const router = useRouter();

  const params =
    useParams<{ notificationId: string }>();

  const notificationId =
    params.notificationId;

  const [notification, setNotification] =
    useState<AdminNotification | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<
    string | null
  >(null);

  useEffect(() => {
    async function loadNotification() {
      try {
        setLoading(true);
        setError(null);
        setNotification(
          await getNotification(
            notificationId,
          ),
        );
      } catch (loadError) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load notification.",
        );
      } finally {
        setLoading(false);
      }
    }

    if (notificationId) {
      void loadNotification();
    }
  }, [notificationId]);

  if (loading) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl animate-pulse space-y-4">
          <div className="h-8 w-48 rounded bg-slate-200" />

          <div className="h-64 rounded-2xl bg-slate-200" />
        </div>
      </div>
    );
  }

  if (error || !notification) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-sm font-medium text-red-700">
            {error ?? "Notification not found."}
          </p>

          <button
            type="button"
            onClick={() =>
              router.push("/notifications")
            }
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Notifications
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        {/* ================================================== */}
        {/* HEADER                                             */}
        {/* ================================================== */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/notifications"
            className="inline-flex w-fit items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={17} />

            Back to Notifications
          </Link>

          <Link
            href={`/notifications/${notification.id}/edit`}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Edit3 size={16} />

            Edit
          </Link>
        </div>

        {/* ================================================== */}
        {/* CONTENT CARD                                       */}
        {/* ================================================== */}

        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          {notification.imageUrl ? (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={notification.imageUrl}
              alt={notification.title}
              className="aspect-video w-full object-cover max-h-96"
            />
          ) : null}

          <div className="p-5 sm:p-8">
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                {notification.typeName ||
                  getNotificationTypeLabel(notification.type)}
              </span>

              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  notification.isActive !== false
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-slate-500"
                }`}
              >
                {notification.isActive !== false ? "Active" : "Inactive"}
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {notification.title}
            </h1>

            <p className="mt-4 text-base leading-7 whitespace-pre-wrap text-slate-600">
              {notification.message}
            </p>

            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-b border-slate-200 pb-6 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2">
                <Users size={16} />
                {notification.audience === "android"
                  ? "Android users only"
                  : notification.audience === "ios"
                    ? "iOS users only"
                    : "All users"}
              </span>

              <span className="inline-flex items-center gap-2">
                <CalendarDays size={16} />
                {formatDate(notification.createdAt)}
              </span>

              {notification.targetId ? (
                <span className="inline-flex items-center gap-2 font-mono">
                  <Hash size={16} />
                  Target: {notification.targetId}
                </span>
              ) : null}
            </div>
          </div>
        </article>

        {/* ================================================== */}
        {/* ATTACHED VIDEO (IF PRESENT)                        */}
        {/* ================================================== */}

        {notification.videoUrl ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-3 flex items-center gap-2 text-slate-900 font-semibold text-base">
              <Film size={18} className="text-blue-600" />
              Attached video
            </div>

            <a
              href={notification.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-xl border border-blue-100 bg-blue-50/60 p-4 hover:bg-blue-100/60 transition"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
                  <PlayCircle size={22} />
                </div>
                <div>
                  <p className="font-semibold text-slate-900 text-sm">
                    Watch video attachment
                  </p>
                  <p className="text-xs text-blue-700 truncate max-w-md">
                    {notification.videoUrl}
                  </p>
                </div>
              </div>

              <ExternalLink size={16} className="text-blue-600" />
            </a>
          </section>
        ) : null}

        {/* ================================================== */}
        {/* CONTENT ATTACHMENT / DEEP LINK                     */}
        {/* ================================================== */}

        {notification.attachment && notification.attachment.type !== "none" ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-3 flex items-center gap-2 text-slate-900 font-semibold text-base">
              <Paperclip size={18} className="text-blue-600" />
              Attached content: {notification.attachment.type}
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <p className="font-bold text-slate-900 text-sm">
                  {notification.attachment.title || "Attached Record"}
                </p>
                {notification.attachment.version ? (
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                    {notification.attachment.version}
                  </span>
                ) : null}
              </div>

              {notification.attachment.subtitle ? (
                <p className="text-xs text-slate-600">
                  {notification.attachment.subtitle}
                </p>
              ) : null}

              {notification.attachment.id ? (
                <p className="text-xs font-mono text-slate-400">
                  ID: {notification.attachment.id}
                </p>
              ) : null}

              {notification.attachment.url ? (
                <a
                  href={notification.attachment.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline pt-1"
                >
                  {notification.attachment.actionText || "Open link"}
                  <ExternalLink size={12} />
                </a>
              ) : null}
            </div>
          </section>
        ) : null}

        {/* ================================================== */}
        {/* AFFILIATE PRODUCT CARD                             */}
        {/* ================================================== */}

        {notification.affiliateProduct ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-3 flex items-center gap-2 text-slate-900 font-semibold text-base">
              <ShoppingBag size={18} className="text-amber-600" />
              Affiliate product / promotion
            </div>

            <div className="flex flex-col sm:flex-row items-start gap-4 rounded-xl border border-amber-200 bg-amber-50/50 p-4">
              {notification.affiliateProduct.imageUrl ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={notification.affiliateProduct.imageUrl}
                  alt={notification.affiliateProduct.title}
                  className="h-24 w-24 rounded-lg object-cover border border-amber-200 bg-white shrink-0"
                />
              ) : null}

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900 text-sm">
                    {notification.affiliateProduct.title}
                  </h3>
                  {notification.affiliateProduct.price ? (
                    <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
                      {notification.affiliateProduct.price}
                    </span>
                  ) : null}
                </div>

                {notification.affiliateProduct.description ? (
                  <p className="mt-1 text-xs text-slate-600">
                    {notification.affiliateProduct.description}
                  </p>
                ) : null}

                {notification.affiliateProduct.affiliateUrl ||
                notification.affiliateProduct.productUrl ? (
                  <a
                    href={
                      notification.affiliateProduct.affiliateUrl ||
                      notification.affiliateProduct.productUrl ||
                      "#"
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white hover:bg-blue-700 transition"
                  >
                    <ShoppingBag size={13} />
                    {notification.affiliateProduct.buttonText || "Buy Now"}
                    <ExternalLink size={12} />
                  </a>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}

        {/* ================================================== */}
        {/* APP PREVIEW                                        */}
        {/* ================================================== */}

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <span className="text-blue-600">
              <BellRing size={18} />
            </span>

            <h2 className="text-base font-semibold text-slate-900">
              Mobile app view
            </h2>
          </div>

          <div className="mx-auto max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            {notification.imageUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={notification.imageUrl}
                alt="Banner"
                className="aspect-video w-full object-cover"
              />
            ) : null}

            <div className="p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
                  {notification.typeName ||
                    getNotificationTypeLabel(notification.type)}
                </span>
                <span className="text-[11px] text-slate-400">
                  {formatDate(notification.createdAt)}
                </span>
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  {notification.title}
                </h3>
                <p className="mt-1 text-xs leading-5 text-slate-600">
                  {notification.message}
                </p>
              </div>

              {notification.attachment &&
              notification.attachment.type !== "none" ? (
                <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-xs">
                  <div className="flex items-center gap-2">
                    <Sparkles size={14} className="text-blue-600" />
                    <span className="font-semibold text-slate-800">
                      {notification.attachment.title ||
                        notification.attachment.type}
                    </span>
                  </div>
                  <span className="font-semibold text-blue-600">
                    {notification.attachment.actionText || "View"} →
                  </span>
                </div>
              ) : null}

              {notification.affiliateProduct ? (
                <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-amber-800">
                      {notification.affiliateProduct.title}
                    </span>
                    {notification.affiliateProduct.price ? (
                      <span className="text-[11px] font-bold text-emerald-700">
                        {notification.affiliateProduct.price}
                      </span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="mt-2 flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white"
                  >
                    <ShoppingBag size={12} />
                    {notification.affiliateProduct.buttonText || "Buy Now"}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

// ============================================================
// DATE FORMAT
// ============================================================

function formatDate(value?: string | null) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
