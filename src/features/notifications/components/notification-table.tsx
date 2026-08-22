"use client";

import {
  BellRing,
  CalendarDays,
  Cross,
  Eye,
  Film,
  Hospital,
  HeartPulse,
  Image as ImageIcon,
  Newspaper,
  Paperclip,
  Pencil,
  Pill,
  Settings,
  ShoppingBag,
  Siren,
  Sparkles,
  Trash2,
  ThumbsUp,
  UserSearch,
} from "lucide-react";

import type {
  AdminNotification,
} from "../types/notification";

import {
  getNotificationTypeLabel,
} from "../types/notification";
import { PublicationStatusBadge } from "@/components/common/publication-status-badge";

// ============================================================
// TYPE ICON
// ============================================================

function getTypeIcon(type: string, typeIcon?: string | null) {
  const key = typeIcon || type;
  switch (key) {
    case "emergency":
    case "siren":
      return Siren;

    case "appointment":
    case "calendar":
      return CalendarDays;

    case "doctor":
    case "stethoscope":
      return UserSearch;

    case "hospital":
    case "building":
      return Hospital;

    case "health":
    case "heart":
      return HeartPulse;

    case "firstAid":
    case "cross":
      return Cross;

    case "blog":
    case "newspaper":
      return Newspaper;

    case "recommendation":
    case "thumbsUp":
      return ThumbsUp;

    case "medicine":
    case "pill":
      return Pill;

    case "appUpdate":
    case "sparkles":
      return Sparkles;

    case "system":
    case "settings":
      return Settings;

    default:
      return BellRing;
  }
}

// ============================================================
// TYPE BADGE COLORS
// ============================================================

function getTypeBadgeClass(type: string, typeColor?: string | null) {
  const key = typeColor || type;
  switch (key) {
    case "emergency":
    case "red":
      return "bg-red-50 text-red-700 border-red-200";

    case "appointment":
    case "purple":
      return "bg-purple-50 text-purple-700 border-purple-200";

    case "doctor":
    case "teal":
      return "bg-teal-50 text-teal-700 border-teal-200";

    case "hospital":
    case "indigo":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";

    case "health":
    case "rose":
      return "bg-rose-50 text-rose-700 border-rose-200";

    case "firstAid":
    case "emerald":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";

    case "blog":
    case "amber":
      return "bg-amber-50 text-amber-700 border-amber-200";

    case "recommendation":
    case "cyan":
      return "bg-cyan-50 text-cyan-700 border-cyan-200";

    case "system":
    case "slate":
      return "bg-slate-100 text-slate-700 border-slate-200";

    default:
      return "bg-blue-50 text-blue-700 border-blue-200";
  }
}

// ============================================================
// PROPS
// ============================================================

type Props = {
  notifications: AdminNotification[];

  loading: boolean;

  deletingId: string | null;

  onView: (
    notification: AdminNotification,
  ) => void;

  onEdit: (
    notification: AdminNotification,
  ) => void;

  onDelete: (
    notification: AdminNotification,
  ) => void;
};

// ============================================================
// SKELETON ROW
// ============================================================

function SkeletonRow() {
  return (
    <tr className="border-b border-slate-100">
      <td className="px-4 py-4">
        <div className="h-4 w-40 animate-pulse rounded bg-slate-200" />
      </td>

      <td className="px-4 py-4">
        <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
      </td>

      <td className="px-4 py-4">
        <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
      </td>

      <td className="px-4 py-4">
        <div className="h-4 w-16 animate-pulse rounded bg-slate-200" />
      </td>

      <td className="px-4 py-4">
        <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
      </td>

      <td className="px-4 py-4">
        <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
      </td>
    </tr>
  );
}

// ============================================================
// TABLE
// ============================================================

export function NotificationTable({
  notifications,
  loading,
  deletingId,
  onView,
  onEdit,
  onDelete,
}: Props) {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <th className="px-4 py-3">
                Title
              </th>

              <th className="px-4 py-3">
                Type
              </th>

              <th className="px-4 py-3">
                Audience
              </th>

              <th className="px-4 py-3">
                Status
              </th>

              <th className="px-4 py-3">
                Created
              </th>

              <th className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            <SkeletonRow />

            <SkeletonRow />

            <SkeletonRow />

            <SkeletonRow />

            <SkeletonRow />
          </tbody>
        </table>
      </div>
    );
  }

  if (notifications.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <BellRing size={26} />
        </div>

        <h3 className="mt-4 text-base font-semibold text-slate-800">
          No notifications
        </h3>

        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Notifications you create here
          are delivered to GoCare app
          users. Create your first one to
          get started.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
              <th className="px-4 py-3">
                Title
              </th>

              <th className="px-4 py-3">
                Type
              </th>

              <th className="px-4 py-3">
                Audience
              </th>

              <th className="px-4 py-3">
                Status
              </th>

              <th className="px-4 py-3">
                Created
              </th>

              <th className="px-4 py-3 text-right">
                Actions
              </th>
            </tr>
          </thead>

          <tbody>
            {notifications.map(
              (notification) => {
                const TypeIcon =
                  getTypeIcon(
                    notification.type,
                    notification.typeIcon,
                  );

                const colorClass =
                  getTypeBadgeClass(
                    notification.type,
                    notification.typeColor,
                  );

                const hasPhoto = Boolean(notification.imageUrl);
                const hasVideo = Boolean(notification.videoUrl);
                const hasAttachment =
                  Boolean(notification.attachment) &&
                  notification.attachment?.type !== "none";
                const hasAffiliate = Boolean(notification.affiliateProduct);

                return (
                  <tr
                    key={notification.id}
                    className="border-b border-slate-100 transition last:border-0 hover:bg-slate-50/60"
                  >
                    {/* TITLE + MESSAGE */}

                    <td className="max-w-xs px-4 py-4">
                      <div className="flex items-start gap-3">
                        {hasPhoto ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={notification.imageUrl!}
                            alt={notification.title}
                            className="h-10 w-10 shrink-0 rounded-lg object-cover border border-slate-200"
                          />
                        ) : (
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border ${colorClass}`}
                          >
                            <TypeIcon size={18} />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="truncate font-semibold text-slate-800">
                            {notification.title}
                          </p>

                          <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                            {notification.message}
                          </p>

                          {/* MEDIA BADGES */}
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            {hasPhoto ? (
                              <span
                                title="Has Photo"
                                className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-600"
                              >
                                <ImageIcon size={10} /> Photo
                              </span>
                            ) : null}

                            {hasVideo ? (
                              <span
                                title="Has Video"
                                className="inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-medium text-blue-700"
                              >
                                <Film size={10} /> Video
                              </span>
                            ) : null}

                            {hasAttachment ? (
                              <span
                                title={`Attached: ${notification.attachment?.type}`}
                                className="inline-flex items-center gap-1 rounded bg-purple-50 px-1.5 py-0.5 text-[10px] font-medium text-purple-700"
                              >
                                <Paperclip size={10} />{" "}
                                {notification.attachment?.title ||
                                  notification.attachment?.type}
                              </span>
                            ) : null}

                            {hasAffiliate ? (
                              <span
                                title="Affiliate Offer"
                                className="inline-flex items-center gap-1 rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-medium text-amber-700"
                              >
                                <ShoppingBag size={10} /> Affiliate
                              </span>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* TYPE */}

                    <td className="px-4 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${colorClass}`}
                      >
                        <TypeIcon size={12} />

                        {notification.typeName ||
                          getNotificationTypeLabel(
                            notification.type,
                          )}
                      </span>
                    </td>

                    {/* AUDIENCE */}

                    <td className="px-4 py-4 text-slate-600">
                      {notification.audience ===
                      "android"
                        ? "Android"
                        : notification.audience ===
                            "ios"
                          ? "iOS"
                          : "All Users"}
                    </td>

                    {/* STATUS */}

                    <td className="px-4 py-4">
                      <PublicationStatusBadge
                        isActive={notification.isActive}
                        publishedAt={notification.publishedAt || notification.createdAt}
                      />
                    </td>

                    {/* CREATED */}

                    <td className="px-4 py-4 text-xs whitespace-nowrap text-slate-500">
                      {formatDate(
                        notification.createdAt,
                      )}
                    </td>

                    {/* ACTIONS */}

                    <td className="px-4 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            onView(
                              notification,
                            )
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-blue-50 hover:text-blue-600"
                          title="View"
                        >
                          <Eye
                            size={16}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onEdit(
                              notification,
                            )
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
                          title="Edit"
                        >
                          <Pencil
                            size={16}
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            onDelete(
                              notification,
                            )
                          }
                          disabled={
                            deletingId ===
                            notification.id
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                          title="Delete"
                        >
                          <Trash2
                            size={16}
                          />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              },
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================
// DATE FORMAT
// ============================================================

function formatDate(value?: string | null) {
  if (!value) {
    return "—";
  }

  const date = new Date(value);

  if (
    Number.isNaN(date.getTime())
  ) {
    return "—";
  }

  return date.toLocaleDateString(
    undefined,
    {
      year: "numeric",
      month: "short",
      day: "numeric",
    },
  );
}
