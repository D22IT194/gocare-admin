"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";

import { NotificationTypeForm } from "@/features/notifications/types/components/notification-type-form";

export default function NewNotificationTypePage() {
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
              New Notification Type
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Add a new category for organizing GoCare notifications.
            </p>
          </div>
        </div>

        <NotificationTypeForm />
      </div>
    </div>
  );
}
