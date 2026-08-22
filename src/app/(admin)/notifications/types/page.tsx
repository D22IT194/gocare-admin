"use client";

import { AlertCircle, ArrowLeft, Plus, Search, Tags } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { useDialog } from "@/components/providers/dialog-provider";
import { NotificationTypeTable } from "@/features/notifications/types/components/notification-type-table";
import { useNotificationTypes } from "@/features/notifications/hooks/use-notification-types";
import type { NotificationTypeItem } from "@/features/notifications/types/notification-type";

export default function NotificationTypesPage() {
  const router = useRouter();
  const { confirm } = useDialog();

  const {
    types,
    loading,
    error,
    search,
    setSearch,
    activeOnly,
    setActiveOnly,
    deletingId,
    removeType,
  } = useNotificationTypes();

  const handleEdit = (item: NotificationTypeItem) => {
    router.push(`/notifications/types/${item.id}/edit`);
  };

  const handleDelete = async (item: NotificationTypeItem) => {
    if (item.isSystem) {
      toast.error(
        "Standard system types cannot be deleted. You can deactivate them instead.",
      );
      return;
    }

    const confirmed = await confirm({
      title: "Delete notification type",
      description: `Delete "${item.name}"? This action cannot be undone.`,
      confirmLabel: "Delete",
      variant: "danger",
    });

    if (!confirmed) return;

    try {
      await removeType(item.id);
      toast.success("Notification type deleted.");
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Unable to delete type.",
      );
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <Link
                href="/notifications"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition hover:bg-slate-50"
                title="Back to notifications"
              >
                <ArrowLeft size={17} />
              </Link>
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Tags size={20} />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Notification Types
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Manage categories and topics for GoCare app notifications.
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => router.push("/notifications/types/new")}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={17} />
            Create Type
          </button>
        </div>

        {/* ERROR */}
        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* FILTERS */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notification types by name or code..."
                className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={
                activeOnly === undefined
                  ? "all"
                  : activeOnly
                    ? "active"
                    : "inactive"
              }
              onChange={(e) => {
                const val = e.target.value;
                if (val === "all") setActiveOnly(undefined);
                else if (val === "active") setActiveOnly(true);
                else setActiveOnly(false);
              }}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="all">All statuses</option>
              <option value="active">Active only</option>
              <option value="inactive">Inactive only</option>
            </select>
          </div>
        </div>

        {/* SUMMARY */}
        <div className="mb-4 flex items-center justify-between">
          <p className="text-sm font-semibold text-slate-800">
            {types.length} {types.length === 1 ? "type" : "types"}
          </p>
        </div>

        {/* TABLE */}
        <NotificationTypeTable
          types={types}
          loading={loading}
          deletingId={deletingId}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}
