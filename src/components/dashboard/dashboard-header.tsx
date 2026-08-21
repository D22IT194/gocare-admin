"use client";

import { LayoutDashboard, RefreshCw } from "lucide-react";

type DashboardHeaderProps = {
  onRefresh: () => void;
  loading: boolean;
  generatedAt?: string | null;
};

export function DashboardHeader({
  onRefresh,
  loading,
  generatedAt,
}: DashboardHeaderProps) {
  const updated = generatedAt
    ? new Date(generatedAt).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : null;

  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
          <LayoutDashboard size={22} />
        </div>
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Live overview of GoCare users, content, and engagement.
            {updated ? ` Updated ${updated}.` : ""}
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onRefresh}
        disabled={loading}
        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
        Refresh
      </button>
    </div>
  );
}
