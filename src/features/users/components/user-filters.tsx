"use client";

import { Filter, RefreshCw, Search, X } from "lucide-react";

import type { UserAccountStatus } from "../types/user";

export type UserContactFilter = "email" | "phone" | "missing";
export type UserHealthFilter = "complete" | "missing";

type Props = {
  search: string;
  status?: UserAccountStatus;
  contact?: UserContactFilter;
  health?: UserHealthFilter;
  loading?: boolean;
  onSearchChange: (value: string) => void;
  onStatusChange: (value: UserAccountStatus | undefined) => void;
  onContactChange: (value: UserContactFilter | undefined) => void;
  onHealthChange: (value: UserHealthFilter | undefined) => void;
  onClear: () => void;
  onRefresh: () => void;
};

const selectClass =
  "h-11 rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export function UserFilters({
  search,
  status,
  contact,
  health,
  loading = false,
  onSearchChange,
  onStatusChange,
  onContactChange,
  onHealthChange,
  onClear,
  onRefresh,
}: Props) {
  const hasFilters =
    search.trim().length > 0 ||
    status !== undefined ||
    contact !== undefined ||
    health !== undefined;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="grid gap-3 lg:grid-cols-4">
        <div className="relative lg:col-span-1">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search name, email, phone..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-2 focus:ring-blue-100"
          />
          {search ? (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
              aria-label="Clear search"
            >
              <X size={17} />
            </button>
          ) : null}
        </div>

        <select
          value={status ?? ""}
          onChange={(event) => {
            const value = event.target.value;
            onStatusChange(
              value === "active" ||
                value === "disabled" ||
                value === "unknown"
                ? value
                : undefined,
            );
          }}
          className={selectClass}
        >
          <option value="">All accounts</option>
          <option value="active">Active / enabled</option>
          <option value="disabled">Disabled / blocked</option>
          <option value="unknown">Unknown auth status</option>
        </select>

        <select
          value={contact ?? ""}
          onChange={(event) => {
            const value = event.target.value;
            onContactChange(
              value === "email" || value === "phone" || value === "missing"
                ? value
                : undefined,
            );
          }}
          className={selectClass}
        >
          <option value="">All contact info</option>
          <option value="email">Has email</option>
          <option value="phone">Has phone</option>
          <option value="missing">Missing email & phone</option>
        </select>

        <select
          value={health ?? ""}
          onChange={(event) => {
            const value = event.target.value;
            onHealthChange(
              value === "complete" || value === "missing" ? value : undefined,
            );
          }}
          className={selectClass}
        >
          <option value="">All health records</option>
          <option value="complete">Has health info</option>
          <option value="missing">No health info</option>
        </select>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        {hasFilters ? (
          <button
            type="button"
            onClick={onClear}
            className="inline-flex h-10 items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <X size={16} />
            Clear filters
          </button>
        ) : null}

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
        <Filter size={13} />
        Filter by account access, contact details, or health profile.
      </div>
    </div>
  );
}
