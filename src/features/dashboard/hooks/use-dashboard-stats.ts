"use client";

import { useCallback, useEffect, useState } from "react";

import {
  getDashboardStats,
  type DashboardStats,
} from "../services/dashboard-service";

export function useDashboardStats() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async (showLoading = false) => {
    if (showLoading) {
      setLoading(true);
    }

    try {
      setError(null);
      const data = await getDashboardStats();
      setStats(data);
    } catch (loadError) {
      console.error("Failed to load dashboard stats:", loadError);
      setError(
        loadError instanceof Error
          ? loadError.message
          : "Unable to load dashboard statistics.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(true);
  }, [load]);

  return {
    stats,
    loading,
    error,
    refresh: () => load(true),
  };
}
