"use client";

import {
  Filter,
  RefreshCw,
  Search,
  X,
} from "lucide-react";

import {
  NOTIFICATION_AUDIENCES,
  NOTIFICATION_TYPE_LABELS,
} from "../types/notification";
import { useNotificationTypes } from "../hooks/use-notification-types";

type Props = {
  search: string;
  type: string;
  audience: string;
  status: string;

  onSearchChange: (
    value: string,
  ) => void;

  onTypeChange: (
    value: string,
  ) => void;

  onAudienceChange: (
    value: string,
  ) => void;

  onStatusChange: (
    value: string,
  ) => void;

  onRefresh: () => void;

  loading: boolean;
};

export function NotificationFilters({
  search,
  type,
  audience,
  status,
  onSearchChange,
  onTypeChange,
  onAudienceChange,
  onStatusChange,
  onRefresh,
  loading,
}: Props) {
  const { types: dynamicTypes } = useNotificationTypes(true);

  const hasFilters =
    search.length > 0 ||
    type.length > 0 ||
    audience.length > 0 ||
    status.length > 0;

  const clearFilters = () => {
    onSearchChange("");
    onTypeChange("");
    onAudienceChange("");
    onStatusChange("");
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        {/* SEARCH */}

        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            value={search}
            onChange={(event) =>
              onSearchChange(
                event.target.value,
              )
            }
            placeholder="Search notifications..."
            className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {/* TYPE */}

        <select
          value={type}
          onChange={(event) =>
            onTypeChange(
              event.target.value,
            )
          }
          className="h-10 min-w-[170px] rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">
            All types
          </option>

          {dynamicTypes.length > 0
            ? dynamicTypes.map((item) => (
                <option
                  key={item.code}
                  value={item.code}
                >
                  {item.name}
                </option>
              ))
            : Object.entries(
                NOTIFICATION_TYPE_LABELS,
              ).map(([code, label]) => (
                <option
                  key={code}
                  value={code}
                >
                  {label}
                </option>
              ))}
        </select>

        {/* AUDIENCE */}

        <select
          value={audience}
          onChange={(event) =>
            onAudienceChange(
              event.target.value,
            )
          }
          className="h-10 min-w-[150px] rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">
            All audiences
          </option>

          {NOTIFICATION_AUDIENCES.map(
            (item) => (
              <option
                key={item}
                value={item}
              >
                {item === "all"
                  ? "All Users"
                  : item ===
                      "android"
                    ? "Android Users"
                    : "iOS Users"}
              </option>
            ),
          )}
        </select>

        {/* STATUS */}

        <select
          value={status}
          onChange={(event) =>
            onStatusChange(
              event.target.value,
            )
          }
          className="h-10 min-w-[150px] rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
        >
          <option value="">All statuses</option>
          <option value="published">Published (Live)</option>
          <option value="scheduled">Scheduled (Future)</option>
          <option value="draft">Draft (Unpublished)</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>

        {/* CLEAR */}

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-100"
          >
            <X size={16} />

            Clear
          </button>
        )}

        {/* REFRESH */}

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={
              loading
                ? "animate-spin"
                : ""
            }
          />

          Refresh
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2 text-xs text-slate-400">
        <Filter size={13} />

        Filter notifications by
        search, type, audience or
        status.
      </div>
    </div>
  );
}
