"use client";

import {
  useCallback,
  useMemo,
} from "react";

import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getFirstAid,
} from "../services/first-aid-service";

import type {
  GetFirstAidParams,
} from "../types/first-aid";

const FIRST_AID_QUERY_KEY = [
  "first-aid",
];

export function useFirstAid(
  params: GetFirstAidParams = {},
) {
  const queryClient =
    useQueryClient();

  const queryParams = useMemo(
    () => ({
      search: params.search,
      categoryId:
        params.categoryId,
      active:
        params.active,
      featured:
        params.featured,
      page:
        params.page ?? 1,
    }),
    [
      params.search,
      params.categoryId,
      params.active,
      params.featured,
      params.page,
    ],
  );

  const query =
    useQuery({
      queryKey: [
        ...FIRST_AID_QUERY_KEY,
        queryParams,
      ],

      queryFn: () =>
        getFirstAid(
          queryParams,
        ),

      placeholderData:
        (
          previousData,
        ) =>
          previousData,
    });

  const refresh =
    useCallback(
      async () => {
        await queryClient.invalidateQueries(
          {
            queryKey:
              FIRST_AID_QUERY_KEY,
          },
        );
      },
      [queryClient],
    );

  return {
    firstAid:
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
      query.error instanceof Error
        ? query.error.message
        : null,

    refresh,
  };
}