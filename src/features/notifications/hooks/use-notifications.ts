"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getNotifications,
  deleteNotification,
} from "../services/notification-service";

import type {
  AdminNotification,
  NotificationStats,
} from "../types/notification";

export function useNotifications() {
  const [notifications, setNotifications] = useState<AdminNotification[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");

  const [type, setType] = useState("");

  const [audience, setAudience] = useState("");

  const [status, setStatus] = useState("");

  // ==========================================================
  // LOAD (EFFECT-SAFE)
  //
  // All state updates happen after an await boundary so the
  // effect never triggers cascading synchronous renders.
  // ==========================================================

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const response = await getNotifications({
          search,
          type,
          audience,
          status,
        });

        if (!mounted) {
          return;
        }

        setNotifications(response.data ?? []);

        setError(null);
      } catch (loadError) {
        console.error("Failed to load notifications:", loadError);

        if (!mounted) {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load notifications.",
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void load();

    return () => {
      mounted = false;
    };
  }, [search, type, audience, status]);

  // ==========================================================
  // MANUAL REFRESH (EVENT HANDLER SAFE)
  // ==========================================================

  const refresh = useCallback(async () => {
    setLoading(true);

    try {
      const response = await getNotifications({
        search,
        type,
        audience,
        status,
      });

      setNotifications(response.data ?? []);

      setError(null);
    } catch (refreshError) {
      console.error("Failed to refresh notifications:", refreshError);

      setError(
        refreshError instanceof Error
          ? refreshError.message
          : "Unable to refresh notifications.",
      );
    } finally {
      setLoading(false);
    }
  }, [search, type, audience, status]);

  // ==========================================================
  // STATS (DERIVED)
  // ==========================================================

  const stats: NotificationStats = {
    total: notifications.length,

    active: notifications.filter((item) => item.isActive !== false).length,

    inactive: notifications.filter((item) => item.isActive === false).length,

    thisMonth: notifications.filter((item) => {
      if (!item.createdAt) {
        return false;
      }

      const date = new Date(item.createdAt);

      const now = new Date();

      return (
        date.getMonth() === now.getMonth() &&
        date.getFullYear() === now.getFullYear()
      );
    }).length,
  };

  // ==========================================================
  // DELETE
  // ==========================================================

  const removeNotification = useCallback(async (notificationId: string) => {
    try {
      setDeletingId(notificationId);

      await deleteNotification(notificationId);

      setNotifications((current) =>
        current.filter((item) => item.id !== notificationId),
      );
    } finally {
      setDeletingId(null);
    }
  }, []);

  return {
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
  };
}
