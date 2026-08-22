"use client";

import { useCallback, useEffect, useState } from "react";

import {
  deleteNotificationType,
  getNotificationTypes,
} from "../services/notification-type-service";

import type { NotificationTypeItem } from "../types/notification-type";

export function useNotificationTypes(initialActiveOnly?: boolean) {
  const [types, setTypes] = useState<NotificationTypeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [activeOnly, setActiveOnly] = useState<boolean | undefined>(
    initialActiveOnly,
  );

  // ==========================================================
  // EFFECT-SAFE LOAD
  // ==========================================================

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const response = await getNotificationTypes({
          search,
          active: activeOnly,
        });

        if (!mounted) {
          return;
        }

        setTypes(response.data ?? []);
        setError(null);
      } catch (loadError) {
        console.error("Failed to load notification types:", loadError);

        if (!mounted) {
          return;
        }

        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load notification types.",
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
  }, [search, activeOnly]);

  // ==========================================================
  // MANUAL REFRESH
  // ==========================================================

  const refresh = useCallback(async () => {
    setLoading(true);

    try {
      const response = await getNotificationTypes({
        search,
        active: activeOnly,
      });

      setTypes(response.data ?? []);
      setError(null);
    } catch (refreshError) {
      console.error("Failed to refresh notification types:", refreshError);

      setError(
        refreshError instanceof Error
          ? refreshError.message
          : "Unable to refresh notification types.",
      );
    } finally {
      setLoading(false);
    }
  }, [search, activeOnly]);

  // ==========================================================
  // DELETE
  // ==========================================================

  const removeType = useCallback(async (typeId: string) => {
    try {
      setDeletingId(typeId);
      await deleteNotificationType(typeId);

      setTypes((current) => current.filter((item) => item.id !== typeId));
    } finally {
      setDeletingId(null);
    }
  }, []);

  return {
    types,
    loading,
    error,
    search,
    setSearch,
    activeOnly,
    setActiveOnly,
    deletingId,
    refresh,
    removeType,
  };
}
