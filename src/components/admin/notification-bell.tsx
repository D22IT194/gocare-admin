"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  BellRing,
  Eye,
  Megaphone,
  Plus,
} from "lucide-react";

import { getNotifications } from "@/features/notifications/services/notification-service";

import { getNotificationTypeLabel } from "@/features/notifications/types/notification";

import type {
  AdminNotification,
} from "@/features/notifications/types/notification";

// ============================================================
// HEADER NOTIFICATION BELL
//
// Shows recent notifications created from the admin panel
// and quick links to manage them.
// ============================================================

export function NotificationBell() {
  const [open, setOpen] = useState(false);

  const [loading, setLoading] = useState(false);

  const [notifications, setNotifications] =
    useState<AdminNotification[]>([]);

  const containerRef =
    useRef<HTMLDivElement | null>(null);

  // ==========================================================
  // LOAD RECENT (ON OPEN)
  // ==========================================================

  useEffect(() => {
    if (!open) {
      return;
    }

    let mounted = true;

    async function loadRecent() {
      try {
        const response =
          await getNotifications();

        if (!mounted) {
          return;
        }

        setNotifications(
          (response.data ?? []).slice(0, 5),
        );
      } catch (error) {
        console.error(
          "Failed to load recent notifications:",
          error,
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadRecent();

    return () => {
      mounted = false;
    };
  }, [open]);

  // ==========================================================
  // CLOSE ON OUTSIDE CLICK
  // ==========================================================

  useEffect(() => {
    if (!open) {
      return;
    }

    function handleClick(
      event: MouseEvent,
    ) {
      if (
        containerRef.current &&
        !containerRef.current.contains(
          event.target as Node,
        )
      ) {
        setOpen(false);
      }
    }

    document.addEventListener(
      "mousedown",
      handleClick,
    );

    return () => {
      document.removeEventListener(
        "mousedown",
        handleClick,
      );
    };
  }, [open]);

  const activeCount =
    notifications.filter(
      (item) => item.isActive !== false,
    ).length;

  return (
    <div
      ref={containerRef}
      className="relative"
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
        aria-label="Notifications"
      >
        <BellRing size={18} />

        {activeCount > 0 ? (
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-blue-600" />
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 z-50 mt-2 w-80 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg">
          {/* HEADER */}

          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
            <p className="text-sm font-semibold text-slate-800">
              Notifications
            </p>

            <Link
              href="/notifications/new"
              onClick={() => setOpen(false)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
            >
              <Plus size={13} />

              New
            </Link>
          </div>

          {/* LIST */}

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="space-y-3 p-4">
                <div className="h-12 animate-pulse rounded-xl bg-slate-100" />

                <div className="h-12 animate-pulse rounded-xl bg-slate-100" />

                <div className="h-12 animate-pulse rounded-xl bg-slate-100" />
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-8 text-center">
                <Megaphone
                  size={22}
                  className="text-slate-300"
                />

                <p className="text-xs text-slate-400">
                  No notifications yet. Create one to update your users.
                </p>
              </div>
            ) : (
              notifications.map((item) => (
                <Link
                  key={item.id}
                  href={`/notifications/${item.id}`}
                  onClick={() => setOpen(false)}
                  className="block border-b border-slate-50 px-4 py-3 transition last:border-0 hover:bg-slate-50"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-semibold text-slate-800">
                      {item.title}
                    </p>

                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        item.isActive !== false
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-400"
                      }`}
                    >
                      {item.isActive !== false
                        ? "Active"
                        : "Off"}
                    </span>
                  </div>

                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-500">
                    {item.message}
                  </p>

                  <p className="mt-1 text-[10px] font-medium tracking-wide text-slate-400 uppercase">
                    {getNotificationTypeLabel(item.type)}
                  </p>
                </Link>
              ))
            )}
          </div>

          {/* FOOTER */}

          <Link
            href="/notifications"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-2 bg-slate-50 px-4 py-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100"
          >
            <Eye size={14} />

            Manage all notifications
          </Link>
        </div>
      ) : null}
    </div>
  );
}
