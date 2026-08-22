'use client';

import {
  AlertCircle,
  BellRing,
  Plus,
  Tags,
} from 'lucide-react';

import { useRouter } from 'next/navigation';

import { toast } from 'sonner';

import { useDialog } from '@/components/providers/dialog-provider';

import { NotificationFilters } from '@/features/notifications/components/notification-filters';

import { NotificationTable } from '@/features/notifications/components/notification-table';

import { useNotifications } from '@/features/notifications/hooks/use-notifications';

import type {
  AdminNotification,
} from '@/features/notifications/types/notification';

export default function NotificationsPage() {
  const { confirm } = useDialog();

  const router = useRouter();

  const {
    notifications,
    loading,
    error,

    search,
    setSearch,

    type,
    setType,

    audience,
    setAudience,

    status,
    setStatus,

    deletingId,

    stats,

    refresh,
    removeNotification,
  } = useNotifications();

  // ==========================================================
  // VIEW
  // ==========================================================

  const handleView = (
    notification: AdminNotification,
  ) => {
    router.push(
      `/notifications/${notification.id}`,
    );
  };

  // ==========================================================
  // EDIT
  // ==========================================================

  const handleEdit = (
    notification: AdminNotification,
  ) => {
    router.push(
      `/notifications/${notification.id}/edit`,
    );
  };

  // ==========================================================
  // DELETE
  // ==========================================================

  const handleDelete = async (
    notification: AdminNotification,
  ) => {
    const confirmed = await confirm({
      title: 'Delete notification',
      description: `Delete "${notification.title}"? This action cannot be undone.`,
      confirmLabel: 'Delete',
      variant: 'danger',
    });

    if (!confirmed) {
      return;
    }

    try {
      await removeNotification(
        notification.id,
      );

      toast.success(
        'Notification deleted successfully.',
      );
    } catch (error) {
      console.error(
        'Delete notification error:',
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to delete notification.',
      );
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* ================================================== */}
        {/* HEADER                                             */}
        {/* ================================================== */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <BellRing size={20} />
              </div>

              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Notifications
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Send updates and announcements
                  to GoCare app users.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() =>
                router.push('/notifications/types')
              }
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <Tags size={16} />

              Manage Types
            </button>

            <button
              type="button"
              onClick={() =>
                router.push('/notifications/new')
              }
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <Plus size={17} />

              New Notification
            </button>
          </div>
        </div>

        {/* ================================================== */}
        {/* STATS                                              */}
        {/* ================================================== */}

        <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label="Total"
            value={stats.total}
          />

          <StatCard
            label="Active"
            value={stats.active}
          />

          <StatCard
            label="Inactive"
            value={stats.inactive}
          />

          <StatCard
            label="This month"
            value={stats.thisMonth}
          />
        </div>

        {/* ================================================== */}
        {/* ERROR                                              */}
        {/* ================================================== */}

        {error && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} />

            <span>{error}</span>
          </div>
        )}

        {/* ================================================== */}
        {/* FILTERS                                            */}
        {/* ================================================== */}

        <NotificationFilters
          search={search}
          type={type}
          audience={audience}
          status={status}
          onSearchChange={setSearch}
          onTypeChange={setType}
          onAudienceChange={setAudience}
          onStatusChange={setStatus}
          onRefresh={refresh}
          loading={loading}
        />

        {/* ================================================== */}
        {/* SUMMARY                                            */}
        {/* ================================================== */}

        <div className="my-5">
          <p className="text-sm font-semibold text-slate-800">
            {notifications.length}{' '}
            {notifications.length === 1
              ? 'notification'
              : 'notifications'}
          </p>

          <p className="text-xs text-slate-400">
            Current filtered results
          </p>
        </div>

        {/* ================================================== */}
        {/* TABLE                                              */}
        {/* ================================================== */}

        <NotificationTable
          notifications={notifications}
          loading={loading}
          deletingId={deletingId}
          onView={handleView}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}

// ============================================================
// STAT CARD
// ============================================================

function StatCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium tracking-wide text-slate-400 uppercase">
        {label}
      </p>

      <p className="mt-1 text-2xl font-bold text-slate-900">
        {value}
      </p>
    </div>
  );
}
