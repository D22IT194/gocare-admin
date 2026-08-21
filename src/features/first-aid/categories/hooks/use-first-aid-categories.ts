"use client";

import {
  useCallback,
  useMemo,
} from "react";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  activateFirstAidCategory,
  createFirstAidCategory,
  deactivateFirstAidCategory,
  getFirstAidCategories,
  updateFirstAidCategory,
} from "../services/first-aid-category-service";

import type {
  FirstAidCategory,
} from "../types/first-aid-category";

import type {
  FirstAidCategoryFormValues,
} from "../schemas/first-aid-category-schema";

const FIRST_AID_CATEGORIES_QUERY_KEY =
  [
    "first-aid-categories",
  ];

export type UseFirstAidCategoriesParams = {
  search?: string;
  active?: boolean;
  page?: number;
};

export function useFirstAidCategories(
  params: UseFirstAidCategoriesParams = {},
) {
  const queryClient =
    useQueryClient();

  const queryParams =
    useMemo(
      () => ({
        search:
          params.search,
        active:
          params.active,
        page:
          params.page ?? 1,
      }),
      [
        params.search,
        params.active,
        params.page,
      ],
    );

  const query =
    useQuery({
      queryKey: [
        ...FIRST_AID_CATEGORIES_QUERY_KEY,
        queryParams,
      ],

      queryFn: () =>
        getFirstAidCategories(
          queryParams,
        ),

      placeholderData:
        (
          previousData,
        ) =>
          previousData,
    });

  // ==========================================================
  // CREATE
  // ==========================================================

  const createMutation =
    useMutation({
      mutationFn: (
        data: FirstAidCategoryFormValues,
      ) =>
        createFirstAidCategory(
          data,
        ),

      onSuccess:
        async () => {
          await queryClient.invalidateQueries(
            {
              queryKey:
                FIRST_AID_CATEGORIES_QUERY_KEY,
            },
          );
        },
    });

  // ==========================================================
  // UPDATE
  // ==========================================================

  const updateMutation =
    useMutation({
      mutationFn: ({
        categoryId,
        data,
      }: {
        categoryId: string;
        data: Partial<FirstAidCategoryFormValues>;
      }) =>
        updateFirstAidCategory(
          categoryId,
          data,
        ),

      onSuccess:
        async () => {
          await queryClient.invalidateQueries(
            {
              queryKey:
                FIRST_AID_CATEGORIES_QUERY_KEY,
            },
          );
        },
    });

  // ==========================================================
  // DEACTIVATE
  // ==========================================================

  const deactivateMutation =
    useMutation({
      mutationFn:
        deactivateFirstAidCategory,

      onSuccess:
        async () => {
          await queryClient.invalidateQueries(
            {
              queryKey:
                FIRST_AID_CATEGORIES_QUERY_KEY,
            },
          );
        },
    });

  // ==========================================================
  // ACTIVATE
  // ==========================================================

  const activateMutation =
    useMutation({
      mutationFn:
        activateFirstAidCategory,

      onSuccess:
        async () => {
          await queryClient.invalidateQueries(
            {
              queryKey:
                FIRST_AID_CATEGORIES_QUERY_KEY,
            },
          );
        },
    });

  // ==========================================================
  // REFRESH
  // ==========================================================

  const refresh =
    useCallback(
      async () => {
        await queryClient.invalidateQueries(
          {
            queryKey:
              FIRST_AID_CATEGORIES_QUERY_KEY,
          },
        );
      },
      [queryClient],
    );

  return {
    categories:
      query.data?.items ?? [],

    total:
      query.data?.total ?? 0,

    page:
      query.data?.page ??
      queryParams.page ??
      1,

    pageSize:
      query.data?.pageSize ??
      20,

    totalPages:
      query.data?.totalPages ??
      0,

    loading:
      query.isLoading,

    fetching:
      query.isFetching,

    error:
      query.error instanceof
      Error
        ? query.error.message
        : null,

    refresh,

    createCategory:
      createMutation.mutateAsync,

    updateCategory:
      updateMutation.mutateAsync,

    activateCategory:
      activateMutation.mutateAsync,

    deactivateCategory:
      deactivateMutation.mutateAsync,

    creating:
      createMutation.isPending,

    updating:
      updateMutation.isPending,

    activating:
      activateMutation.isPending,

    deactivating:
      deactivateMutation.isPending,
  };
}