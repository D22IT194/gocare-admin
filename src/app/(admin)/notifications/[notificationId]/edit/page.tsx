"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";

import {
  NotificationForm,
} from "@/features/notifications/components/notification-form";

import {
  getNotification,
} from "@/features/notifications/services/notification-service";

import type {
  AdminNotification,
} from "@/features/notifications/types/notification";

export default function EditNotificationPage() {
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
      <div className="flex items-center justify-center p-16">
        <Loader2
          size={28}
          className="animate-spin text-blue-600"
        />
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
      <div className="mx-auto max-w-4xl">
        {/* ================================================== */}
        {/* HEADER                                             */}
        {/* ================================================== */}

        <div className="mb-6 flex items-center gap-3">
          <Link
            href={`/notifications/${notification.id}`}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
            aria-label="Back to notification"
          >
            <ArrowLeft size={17} />
          </Link>

          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Edit Notification
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Update the announcement shown to
              GoCare app users.
            </p>
          </div>
        </div>

        {/* ================================================== */}
        {/* FORM                                               */}
        {/* ================================================== */}

        <NotificationForm
          notification={notification}
        />
      </div>
    </div>
  );
}
