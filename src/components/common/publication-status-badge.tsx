"use client";

import { CheckCircle2, Clock, FileText } from "lucide-react";
import {
  formatScheduledDate,
  getPublicationStatus,
} from "@/lib/utils/publication-status";

type Props = {
  isActive?: boolean | null;
  publishedAt?: string | Date | null;
  status?: string | null;
  showDate?: boolean;
};

export function PublicationStatusBadge({
  isActive = true,
  publishedAt,
  status,
  showDate = false,
}: Props) {
  const pubStatus = getPublicationStatus({
    isActive,
    publishedAt,
    status,
  });

  if (pubStatus === "draft") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 border border-slate-200">
        <FileText size={11} />
        Draft
      </span>
    );
  }

  if (pubStatus === "scheduled") {
    return (
      <span
        title={publishedAt ? `Scheduled for: ${formatScheduledDate(publishedAt)}` : undefined}
        className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 border border-amber-200"
      >
        <Clock size={11} />
        Scheduled
        {showDate && publishedAt ? ` (${formatScheduledDate(publishedAt)})` : null}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-200">
      <CheckCircle2 size={11} />
      Published
    </span>
  );
}
