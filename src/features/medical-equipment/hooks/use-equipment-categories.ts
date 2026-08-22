'use client';

import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  activateEquipmentCategory,
  deactivateEquipmentCategory,
  deleteEquipmentCategory,
  getEquipmentCategories,
} from '../services/equipment-category-service';
import { toast } from 'sonner';

import type {
  EquipmentCategory,
  GetEquipmentCategoriesParams,
} from '../types/equipment-category';

// ============================================================
// CONSTANTS
// ============================================================

const PAGE_SIZE = 20;

// ============================================================
// HOOK
// ============================================================

export function useEquipmentCategories() {
  // ==========================================================
  // DATA
  // ==========================================================

  const [
    categories,
    setCategories,
  ] = useState<EquipmentCategory[]>(
    [],
  );

  // ==========================================================
  // LOADING
  // ==========================================================

  const [
    loading,
    setLoading,
  ] = useState(true);

  // ==========================================================
  // ERROR
  // ==========================================================

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  // ==========================================================
  // SEARCH
  // ==========================================================

  const [
    search,
    setSearch,
  ] = useState('');

  // ==========================================================
  // ACTIVE FILTER
  // ==========================================================

  const [
    active,
    setActive,
  ] = useState<
    boolean | undefined
  >(undefined);

  // ==========================================================
  // PAGINATION
  // ==========================================================

  const [
    page,
    setPage,
  ] = useState(1);

  const [
    total,
    setTotal,
  ] = useState(0);

  const [
    totalPages,
    setTotalPages,
  ] = useState(0);

  // ==========================================================
  // ACTION LOADING
  // ==========================================================

  const [
    actionLoadingId,
    setActionLoadingId,
  ] = useState<string | null>(
    null,
  );

  // ==========================================================
  // LOAD CATEGORIES
  // ==========================================================

  const loadCategories =
    useCallback(
      async () => {
        try {
          setLoading(true);

          setError(null);

          const params: GetEquipmentCategoriesParams =
            {
              search,

              active,

              page,

              pageSize:
                PAGE_SIZE,
            };

          const response =
            await getEquipmentCategories(
              params,
            );

          setCategories(
            Array.isArray(
              response.data,
            )
              ? response.data
              : [],
          );

          setTotal(
            Number(
              response.pagination
                .total,
            ) || 0,
          );

          setPage(
            Number(
              response.pagination
                .page,
            ) || 1,
          );

          setTotalPages(
            Number(
              response.pagination
                .totalPages,
            ) || 0,
          );
        } catch (error) {
          console.error(
            'Failed to load medical equipment categories:',
            error,
          );

          setCategories([]);

          setError(
            error instanceof Error
              ? error.message
              : 'Unable to load medical equipment categories.',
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

  // ==========================================================
  // INITIAL / FILTER / PAGE LOAD
  // ==========================================================

  useEffect(() => {
    void loadCategories();
  }, [
    loadCategories,
  ]);

  // ==========================================================
  // CHANGE PAGE
  // ==========================================================

  const changePage =
    useCallback(
      (
        nextPage: number,
      ) => {
        if (
          nextPage < 1
        ) {
          return;
        }

        if (
          totalPages > 0 &&
          nextPage > totalPages
        ) {
          return;
        }

        setPage(
          nextPage,
        );
      },
      [
        totalPages,
      ],
    );

  // ==========================================================
  // CHANGE SEARCH
  // ==========================================================

  const changeSearch =
    useCallback(
      (
        value: string,
      ) => {
        setSearch(
          value,
        );

        setPage(1);
      },
      [],
    );

  // ==========================================================
  // CHANGE ACTIVE FILTER
  // ==========================================================

  const changeActive =
    useCallback(
      (
        value:
          | boolean
          | undefined,
      ) => {
        setActive(
          value,
        );

        setPage(1);
      },
      [],
    );

  // ==========================================================
  // TOGGLE CATEGORY STATUS
  // ==========================================================

  const toggleStatus =
    useCallback(
      async (
        category: EquipmentCategory,
      ) => {
        try {
          setActionLoadingId(
            category.id,
          );

          if (
            category.isActive
          ) {
            await deactivateEquipmentCategory(
              category.id,
            );
            toast.success("Category deactivated.");
          } else {
            await activateEquipmentCategory(
              category.id,
            );
            toast.success("Category activated.");
          }

          await loadCategories();
        } catch (error) {
          console.error(
            'Failed to update medical equipment category status:',
            error,
          );

          const msg =
            error instanceof Error
              ? error.message
              : 'Unable to update medical equipment category status.';
          setError(msg);
          toast.error(msg);
        } finally {
          setActionLoadingId(
            null,
          );
        }
      },
      [
        loadCategories,
      ],
    );

  // ==========================================================
  // REFRESH
  // ==========================================================

  const remove =
    useCallback(
      async (
        category: EquipmentCategory,
      ) => {
        try {
          setActionLoadingId(category.id);

          await deleteEquipmentCategory(category.id);
          await loadCategories();
        } catch (error) {
          console.error(
            'Failed to delete medical equipment category:',
            error,
          );

          throw error;
        } finally {
          setActionLoadingId(null);
        }
      },
      [loadCategories],
    );

  const refresh =
    useCallback(
      async () => {
        await loadCategories();
      },
      [
        loadCategories,
      ],
    );

  // ==========================================================
  // RETURN
  // ==========================================================

  return {
    // --------------------------------------------------------
    // DATA
    // --------------------------------------------------------

    categories,

    // --------------------------------------------------------
    // STATE
    // --------------------------------------------------------

    loading,

    error,

    // --------------------------------------------------------
    // SEARCH
    // --------------------------------------------------------

    search,

    setSearch:
      changeSearch,

    // --------------------------------------------------------
    // ACTIVE
    // --------------------------------------------------------

    active,

    setActive:
      changeActive,

    // --------------------------------------------------------
    // PAGINATION
    // --------------------------------------------------------

    page,

    setPage:
      changePage,

    total,

    totalPages,

    pageSize:
      PAGE_SIZE,

    // --------------------------------------------------------
    // ACTION
    // --------------------------------------------------------

    actionLoadingId,

    toggleStatus,

    remove,

    // --------------------------------------------------------
    // REFRESH
    // --------------------------------------------------------

    refresh,
  };
}