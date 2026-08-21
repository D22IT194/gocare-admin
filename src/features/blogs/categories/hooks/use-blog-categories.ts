"use client";

import {
  useCallback,
  useEffect,
  useState,
} from "react";

import {
  activateBlogCategory,
  deactivateBlogCategory,
  deleteBlogCategory,
  getBlogCategories,
} from "../services/blog-category-service";

import type {
  BlogCategory,
  GetBlogCategoriesParams,
} from "../types/blog-category";

import { useDialog } from "@/components/providers/dialog-provider";

const PAGE_SIZE = 20;

export function useBlogCategories() {
  const { confirm, alert } = useDialog();
  const [
    categories,
    setCategories,
  ] = useState<BlogCategory[]>([]);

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

  const [
    actionLoadingId,
    setActionLoadingId,
  ] = useState<string | null>(
    null,
  );

  // ==========================================================
  // LOAD
  // ==========================================================

  const loadCategories =
    useCallback(
      async () => {
        try {
          setLoading(true);

          setError(null);

          const params: GetBlogCategoriesParams =
            {
              search,

              active,

              page,

              pageSize:
                PAGE_SIZE,
            };

          const response =
            await getBlogCategories(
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
              response.total,
            ) || 0,
          );

          setPage(
            Number(
              response.page,
            ) || 1,
          );

          setTotalPages(
            Number(
              response.totalPages,
            ) || 0,
          );
        } catch (error) {
          console.error(
            "Failed to load blog categories:",
            error,
          );

          setCategories([]);

          setError(
            error instanceof Error
              ? error.message
              : "Unable to load blog categories.",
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

  useEffect(() => {
    loadCategories();
  }, [
    loadCategories,
  ]);

  // ==========================================================
  // TOGGLE STATUS
  // ==========================================================

  const toggleStatus =
    useCallback(
      async (
        category: BlogCategory,
      ) => {
        const action = category.isActive ? "Deactivate" : "Activate";
        const confirmed = await confirm({
          title: `${action} category`,
          description: `${action} "${category.name}"?`,
          confirmLabel: action,
          variant: category.isActive ? "danger" : "warning",
        });

        if (!confirmed) {
          return;
        }

        try {
          setActionLoadingId(
            category.id,
          );

          if (
            category.isActive
          ) {
            await deactivateBlogCategory(
              category.id,
            );
          } else {
            await activateBlogCategory(
              category.id,
            );
          }

          await loadCategories();
        } catch (error) {
          console.error(
            "Failed to update blog category status:",
            error,
          );

          await alert({
            title: "Unable to update category",
            description:
              error instanceof Error
                ? error.message
                : "Unable to update blog category status.",
            variant: "danger",
          });
        } finally {
          setActionLoadingId(
            null,
          );
        }
      },
      [
        loadCategories,
        alert,
        confirm,
      ],
    );

  const removeCategory = useCallback(
    async (category: BlogCategory) => {
      const confirmed = await confirm({
        title: "Delete category",
        description: `Delete "${category.name}"? Articles using this category must be changed first.`,
        confirmLabel: "Delete",
        variant: "danger",
      });

      if (!confirmed) {
        return;
      }

      try {
        setActionLoadingId(category.id);
        await deleteBlogCategory(category.id);
        await loadCategories();
      } catch (error) {
        await alert({
          title: "Unable to delete category",
          description:
            error instanceof Error
              ? error.message
              : "Unable to delete blog category.",
          variant: "danger",
        });
      } finally {
        setActionLoadingId(null);
      }
    },
    [alert, confirm, loadCategories],
  );

  // ==========================================================
  // REFRESH
  // ==========================================================

  const refresh =
    useCallback(
      async () => {
        await loadCategories();
      },
      [
        loadCategories,
      ],
    );

  return {
    categories,

    loading,

    error,

    search,

    setSearch,

    active,

    setActive,

    page,

    setPage,

    total,

    totalPages,

    pageSize:
      PAGE_SIZE,

    actionLoadingId,

    toggleStatus,

    removeCategory,

    refresh,
  };
}