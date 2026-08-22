"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";

import { NotificationTypeForm } from "@/features/notifications/types/components/notification-type-form";
import { getNotificationType } from "@/features/notifications/services/notification-type-service";
import type { NotificationTypeItem } from "@/features/notifications/types/notification-type";

export default function EditNotificationTypePage() {
  const router = useRouter();
  const params = useParams<{ typeId: string }>();
  const typeId = params.typeId;

  const [notificationType, setNotificationType] =
    useState<NotificationTypeItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadType() {
      try {
        const data = await getNotificationType(typeId);
        if (!mounted) return;
        setNotificationType(data);
      } catch (loadError) {
        if (!mounted) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load notification type.",
        );
      } finally {
        if (mounted) setLoading(false);
      }
    }

    if (typeId) {
      void loadType();
    }

    return () => {
      mounted = false;
    };
  }, [typeId]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-16">
        <Loader2 size={28} className="animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !notificationType) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-3xl rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
          <p className="text-sm font-medium text-red-700">
            {error ?? "Notification type not found."}
          </p>
          <button
            type="button"
            onClick={() => router.push("/notifications/types")}
            className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white"
          >
            Back to Types
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center gap-3">
          <Link
            href="/notifications/types"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
            aria-label="Back to notification types"
          >
            <ArrowLeft size={17} />
          </Link>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              Edit Notification Type
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Update category settings and display preferences.
            </p>
          </div>
        </div>

        <NotificationTypeForm notificationType={notificationType} />
      </div>
    </div>
  );
}
