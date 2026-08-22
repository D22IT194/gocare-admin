"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  activateEmergencyCategory,
  deactivateEmergencyCategory,
  deleteEmergencyCategory,
  getEmergencyCategories,
} from "../services/emergency-category-service";

import type {
  EmergencyCategory,
} from "../types/emergency-category";

import { useDialog } from "@/components/providers/dialog-provider";
import { toast } from "sonner";

export function useEmergencyCategories() {
  const { alert } = useDialog();
  // ============================================================
  // FILTERS
  // ============================================================

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    active,
    setActive,
  ] = useState<boolean | undefined>(
    undefined,
  );

  // ============================================================
  // PAGINATION
  // ============================================================

  const [
    page,
    setPage,
  ] = useState(1);

  const [
    pageSize,
    setPageSize,
  ] = useState(20);

  const [
    total,
    setTotal,
  ] = useState(0);

  const [
    totalPages,
    setTotalPages,
  ] = useState(0);

  // ============================================================
  // DATA
  // ============================================================

  const [
    categories,
    setCategories,
  ] = useState<
    EmergencyCategory[]
  >([]);

  // ============================================================
  // LOADING / ERROR
  // ============================================================

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  // ============================================================
  // ACTION LOADING
  // ============================================================

  const [
    actionLoadingId,
    setActionLoadingId,
  ] = useState<string | null>(
    null,
  );

  // ============================================================
  // LOAD CATEGORIES
  // ============================================================

  const loadCategories =
    useCallback(
      async () => {
        try {
          setLoading(true);
          setError(null);

          const response =
            await getEmergencyCategories({
              search:
                search.trim() ||
                undefined,

              active,

              page,
            });

          setCategories(
            Array.isArray(
              response.items,
            )
              ? response.items
              : [],
          );

          setTotal(
            Number(
              response.total,
            ) || 0,
          );

          setPageSize(
            Number(
              response.pageSize,
            ) || 20,
          );

          setTotalPages(
            Number(
              response.totalPages,
            ) || 0,
          );

          /*
           * Keep the API page in sync.
           * This also protects against an invalid
           * page being returned by the backend.
           */
          const responsePage =
            Number(
              response.page,
            ) || 1;

          if (
            responsePage !==
            page
          ) {
            setPage(
              responsePage,
            );
          }
        } catch (error) {
          console.error(
            "Failed to load emergency categories:",
            error,
          );

          setCategories([]);

          setTotal(0);

          setTotalPages(0);

          setError(
            error instanceof Error
              ? error.message
              : "Unable to load emergency categories.",
          );
        } finally {
          setLoading(false);
        }
      },
      [
        search,
        active,
        page,
      ],
    );

  // ============================================================
  // LOAD DATA
  // ============================================================

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  // ============================================================
  // TOGGLE STATUS
  // ============================================================

  const toggleStatus =
    useCallback(
      async (
        category: EmergencyCategory,
      ) => {
        try {
          setActionLoadingId(
            category.id,
          );

          if (
            category.isActive
          ) {
            await deactivateEmergencyCategory(
              category.id,
            );
            toast.success("Emergency category deactivated.");
          } else {
            await activateEmergencyCategory(
              category.id,
            );
            toast.success("Emergency category activated.");
          }

          await loadCategories();
        } catch (error) {
          console.error(
            "Failed to update emergency category status:",
            error,
          );

          const msg =
            error instanceof Error
              ? error.message
              : "Unable to update emergency category status.";
          toast.error(msg);
          await alert({
            title: "Unable to update category",
            description: msg,
            variant: "danger",
          });
        } finally {
          setActionLoadingId(
            null,
          );
        }
      },
      [loadCategories, alert],
    );

  const remove = useCallback(
    async (category: EmergencyCategory) => {
      try {
        setActionLoadingId(category.id);
        await deleteEmergencyCategory(category.id);
        await loadCategories();
      } catch (error) {
        console.error("Failed to delete emergency category:", error);
        throw error;
      } finally {
        setActionLoadingId(null);
      }
    },
    [loadCategories],
  );

  // ============================================================
  // RETURN
  // ============================================================

  return {
    // Data
    categories,

    // Loading / error
    loading,
    error,

    // Filters
    search,
    setSearch,

    active,
    setActive,

    // Pagination
    page,
    setPage,

    pageSize,

    total,
    totalPages,

    // Actions
    actionLoadingId,

    toggleStatus,
    remove,

    // Manual reload
    reload:
      loadCategories,
  };
}