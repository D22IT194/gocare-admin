"use client";

import { useCallback, useEffect, useState } from "react";

import { getNotification } from "../services/notification-service";

import type { AdminNotification } from "../types/notification";

export function useNotification(notificationId?: string) {
  const [notification, setNotification] = useState<AdminNotification | null>(
    null,
  );

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      if (!notificationId) {
        if (!mounted) return;
        setNotification(null);
        setLoading(false);
        return;
      }

      try {
        const data = await getNotification(notificationId);
        if (!mounted) return;
        setNotification(data);
        setError(null);
      } catch (loadError) {
        if (!mounted) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load notification.",
        );
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void load();

    return () => {
      mounted = false;
    };
  }, [notificationId]);

  const refresh = useCallback(async () => {
    if (!notificationId) return;
    setLoading(true);
    try {
      const data = await getNotification(notificationId);
      setNotification(data);
      setError(null);
    } catch (loadError) {
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load notification.",
      );
    } finally {
      setLoading(false);
    }
  }, [notificationId]);

  return {
    notification,
    loading,
    error,
    refresh,
  };
}
