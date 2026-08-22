"use client";

import { Calendar, Clock } from "lucide-react";

type Props = {
  value?: string | null;
  onChange: (value: string) => void;
  label?: string;
  description?: string;
  required?: boolean;
  error?: string;
  disabled?: boolean;
};

// ============================================================
// HELPER: Convert ISO/Date to YYYY-MM-DDTHH:mm (datetime-local)
// ============================================================

export function toDateTimeLocalString(date?: string | Date | null): string {
  if (!date) {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 16);
  }

  const d = new Date(date);
  if (isNaN(d.getTime())) {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, 16);
  }

  const offset = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - offset).toISOString().slice(0, 16);
}

// ============================================================
// COMPONENT
// ============================================================

export function PublishDatePicker({
  value,
  onChange,
  label = "Publish date & time",
  description = "Manually set the exact date and time this record is published.",
  required = false,
  error,
  disabled = false,
}: Props) {
  const localValue = toDateTimeLocalString(value);

  const handleSetNow = () => {
    onChange(toDateTimeLocalString(new Date()));
  };

  return (
    <div>
      <div className="flex items-center justify-between gap-2 mb-2">
        <label className="block text-sm font-semibold text-slate-700">
          {label}
          {required ? <span className="ml-1 text-red-500">*</span> : null}
        </label>

        <button
          type="button"
          onClick={handleSetNow}
          disabled={disabled}
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
        >
          <Clock size={12} />
          Set to now
        </button>
      </div>

      <div className="relative">
        <Calendar
          size={16}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />

        <input
          type="datetime-local"
          value={localValue}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className={`h-11 w-full rounded-xl border bg-white pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50 ${
            error
              ? "border-red-300 focus:border-red-500 focus:ring-red-100"
              : "border-slate-200"
          }`}
        />
      </div>

      {description ? (
        <p className="mt-1.5 text-xs text-slate-500">{description}</p>
      ) : null}

      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : null}
    </div>
  );
}
