"use client";

import {
  BellRing,
  CalendarDays,
  Cross,
  HeartPulse,
  Hospital,
  Newspaper,
  Package,
  Pencil,
  Pill,
  Settings,
  ShieldCheck,
  Siren,
  Sparkles,
  ThumbsUp,
  Trash2,
  UserSearch,
} from "lucide-react";

import type { NotificationTypeItem } from "../../types/notification-type";

type Props = {
  types: NotificationTypeItem[];
  loading: boolean;
  deletingId: string | null;
  onEdit: (item: NotificationTypeItem) => void;
  onDelete: (item: NotificationTypeItem) => void;
};

export function getTypeLucideIcon(iconName?: string | null) {
  switch (iconName) {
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
    case "system":
    case "settings":
      return Settings;
    case "medicine":
    case "pill":
      return Pill;
    case "medicalEquipment":
    case "package":
      return Package;
    case "appUpdate":
    case "sparkles":
      return Sparkles;
    default:
      return BellRing;
  }
}

export function getColorClass(color?: string | null) {
  switch (color) {
    case "red":
      return "bg-red-50 text-red-700 border-red-200";
    case "purple":
      return "bg-purple-50 text-purple-700 border-purple-200";
    case "teal":
      return "bg-teal-50 text-teal-700 border-teal-200";
    case "indigo":
      return "bg-indigo-50 text-indigo-700 border-indigo-200";
    case "rose":
      return "bg-rose-50 text-rose-700 border-rose-200";
    case "emerald":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
    case "amber":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "cyan":
      return "bg-cyan-50 text-cyan-700 border-cyan-200";
    case "slate":
      return "bg-slate-100 text-slate-700 border-slate-200";
    default:
      return "bg-blue-50 text-blue-700 border-blue-200";
  }
}

export function NotificationTypeTable({
  types,
  loading,
  deletingId,
  onEdit,
  onDelete,
}: Props) {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Code / Slug</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {[1, 2, 3, 4, 5].map((key) => (
              <tr key={key} className="border-b border-slate-100">
                <td className="px-4 py-4">
                  <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
                </td>
                <td className="px-4 py-4">
                  <div className="h-4 w-24 animate-pulse rounded bg-slate-200" />
                </td>
                <td className="px-4 py-4">
                  <div className="h-4 w-48 animate-pulse rounded bg-slate-200" />
                </td>
                <td className="px-4 py-4">
                  <div className="h-4 w-16 animate-pulse rounded bg-slate-200" />
                </td>
                <td className="px-4 py-4">
                  <div className="ml-auto h-4 w-16 animate-pulse rounded bg-slate-200" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (types.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          <BellRing size={26} />
        </div>
        <h3 className="mt-4 text-base font-semibold text-slate-800">
          No notification types
        </h3>
        <p className="mt-1 max-w-sm text-sm text-slate-500">
          Notification types categorize messages sent to users (e.g. General,
          Doctor, Medicine, Emergency, etc.).
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Code / Slug</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {types.map((item) => {
              const Icon = getTypeLucideIcon(item.icon || item.code);
              const colorClass = getColorClass(item.color);

              return (
                <tr
                  key={item.id}
                  className="border-b border-slate-100 transition last:border-0 hover:bg-slate-50/60"
                >
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-3">
                      <div
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${colorClass}`}
                      >
                        <Icon size={16} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-slate-800">
                            {item.name}
                          </p>
                          {item.isSystem ? (
                            <span
                              title="Standard system type"
                              className="inline-flex items-center gap-1 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600"
                            >
                              <ShieldCheck size={11} />
                              Default
                            </span>
                          ) : null}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="px-4 py-4">
                    <code className="rounded bg-slate-100 px-2 py-1 text-xs font-mono font-medium text-slate-700">
                      {item.code}
                    </code>
                  </td>

                  <td className="max-w-xs px-4 py-4 text-xs text-slate-500">
                    <p className="line-clamp-2">{item.description || "—"}</p>
                  </td>

                  <td className="px-4 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold ${
                        item.isActive !== false
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {item.isActive !== false ? "Active" : "Inactive"}
                    </span>
                  </td>

                  <td className="px-4 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onEdit(item)}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-amber-50 hover:text-amber-600"
                        title="Edit"
                      >
                        <Pencil size={16} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(item)}
                        disabled={deletingId === item.id}
                        className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                        title="Delete"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
