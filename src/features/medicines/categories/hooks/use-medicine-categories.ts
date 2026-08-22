"use client";

import { useCallback, useEffect, useState } from "react";

import { getMedicineCategories } from "../services/medicine-category-service";
import type { MedicineCategory } from "../models/medicine-category";

export function useMedicineCategories() {
  const [categories, setCategories] = useState<MedicineCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      try {
        const result = await getMedicineCategories();
        if (!mounted) return;
        setCategories(Array.isArray(result) ? result : []);
        setError(null);
      } catch (loadError) {
        console.error("Failed to load medicine categories:", loadError);
        if (!mounted) return;
        setCategories([]);
        setError(
          loadError instanceof Error
            ? loadError.message
            : "Unable to load medicine categories.",
        );
      } finally {
        if (mounted) setLoading(false);
      }
    }

    void load();

    return () => {
      mounted = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    setIsRefreshing(true);
    try {
      const result = await getMedicineCategories();
      setCategories(Array.isArray(result) ? result : []);
      setError(null);
    } catch (refreshError) {
      console.error("Failed to refresh medicine categories:", refreshError);
      setError(
        refreshError instanceof Error
          ? refreshError.message
          : "Unable to refresh medicine categories.",
      );
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  return {
    categories,
    loading,
    error,
    refresh,
    refetch: refresh,
    isRefreshing,
  };
}
