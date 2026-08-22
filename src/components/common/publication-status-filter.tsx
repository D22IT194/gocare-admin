"use client";

import type { StatusFilterOption } from "@/lib/utils/publication-status";

type Props = {
  value: StatusFilterOption | string;
  onChange: (value: StatusFilterOption) => void;
  disabled?: boolean;
  className?: string;
};

export function PublicationStatusFilter({
  value,
  onChange,
  disabled = false,
  className = "h-10 min-w-[150px] rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50",
}: Props) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as StatusFilterOption)}
      disabled={disabled}
      className={className}
    >
      <option value="all">All statuses</option>
      <option value="published">Published (Live)</option>
      <option value="scheduled">Scheduled (Future)</option>
      <option value="draft">Draft (Unpublished)</option>
    </select>
  );
}
