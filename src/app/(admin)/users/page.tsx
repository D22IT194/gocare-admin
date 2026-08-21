"use client";

import {
  Layers,
  RefreshCw,
  UserRound,
  Users as UsersIcon,
} from "lucide-react";
import { useRouter } from "next/navigation";

import { UserCard } from "@/features/users/components/user-card";
import { UserFilters } from "@/features/users/components/user-filters";
import { UserPagination } from "@/features/users/components/user-pagination";
import { useUsers } from "@/features/users/hooks/use-users";

export default function UsersPage() {
  const router = useRouter();
  const {
    users,
    pagination,
    search,
    status,
    contact,
    health,
    hasFilters,
    loading,
    error,
    setPage,
    setSearch,
    setStatus,
    setContact,
    setHealth,
    clearFilters,
    refresh,
  } = useUsers();

  const activeOnPage = users.filter(
    (user) => user.accountStatus === "active",
  ).length;
  const disabledOnPage = users.filter(
    (user) => user.accountStatus === "disabled",
  ).length;

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <UsersIcon size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Users
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Browse GoCare accounts, profiles, and access status.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        <div className="mb-5 grid gap-4 sm:grid-cols-3">
          <SummaryCard
            icon={<UsersIcon size={18} />}
            label="Matching users"
            value={pagination.total}
            hint={hasFilters ? "Filtered results" : "Across all pages"}
            tone="blue"
          />
          <SummaryCard
            icon={<UserRound size={18} />}
            label="Active on this page"
            value={activeOnPage}
            hint={`${disabledOnPage} disabled here`}
            tone="green"
          />
          <SummaryCard
            icon={<Layers size={18} />}
            label="Pages"
            value={pagination.totalPages}
            hint={`Page ${pagination.page} of ${pagination.totalPages}`}
            tone="slate"
          />
        </div>

        <div className="mb-5">
          <UserFilters
            search={search}
            status={status}
            contact={contact}
            health={health}
            loading={loading}
            onSearchChange={setSearch}
            onStatusChange={setStatus}
            onContactChange={setContact}
            onHealthChange={setHealth}
            onClear={clearFilters}
            onRefresh={refresh}
          />
        </div>

        {error ? (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        ) : null}

        {loading ? (
          <UserGridSkeleton />
        ) : users.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <UserRound className="mx-auto text-slate-300" size={42} />
            <h3 className="mt-4 text-sm font-semibold text-slate-900">
              No users found
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {hasFilters
                ? "Try changing search or filters."
                : "Users will appear here once they register in GoCare."}
            </p>
            {hasFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-4 inline-flex h-10 items-center justify-center rounded-xl bg-slate-900 px-4 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Clear filters
              </button>
            ) : null}
          </div>
        ) : (
          <>
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-slate-500">
                <span className="font-semibold text-slate-800">
                  {pagination.total}
                </span>{" "}
                user{pagination.total === 1 ? "" : "s"}
                {hasFilters ? " matching filters" : ""}
              </p>
              {hasFilters ? (
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  Filters applied
                </span>
              ) : null}
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {users.map((user) => (
                <UserCard
                  key={user.id}
                  user={user}
                  onView={() => router.push(`/users/${user.id}`)}
                />
              ))}
            </div>

            <div className="mt-4 rounded-2xl border border-slate-200 bg-white shadow-sm">
              <UserPagination
                page={pagination.page}
                totalPages={pagination.totalPages}
                total={pagination.total}
                pageSize={pagination.pageSize}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function SummaryCard({
  icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: number;
  hint: string;
  tone: "blue" | "green" | "slate";
}) {
  const toneClass = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-emerald-50 text-emerald-600",
    slate: "bg-slate-100 text-slate-600",
  }[tone];

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className={`mb-3 inline-flex h-9 w-9 items-center justify-center rounded-xl ${toneClass}`}>
        {icon}
      </div>
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
      <p className="mt-1 text-xs text-slate-400">{hint}</p>
    </div>
  );
}

function UserGridSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulse rounded-2xl border border-slate-200 bg-white p-4"
        >
          <div className="flex gap-3">
            <div className="h-12 w-12 rounded-xl bg-slate-100" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-32 rounded bg-slate-100" />
              <div className="h-2.5 w-24 rounded bg-slate-100" />
              <div className="h-5 w-16 rounded-full bg-slate-100" />
            </div>
          </div>
          <div className="mt-4 h-16 rounded-xl bg-slate-50" />
          <div className="mt-4 h-9 rounded-lg bg-slate-100" />
        </div>
      ))}
    </div>
  );
}
