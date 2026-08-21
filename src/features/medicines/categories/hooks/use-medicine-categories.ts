"use client";

import {
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getMedicineCategories,
} from "../services/medicine-category-service";

const MEDICINE_CATEGORIES_QUERY_KEY = [
  "medicine-categories",
];

export function useMedicineCategories() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: MEDICINE_CATEGORIES_QUERY_KEY,

    queryFn: async () => {
      console.log(
        "[Medicine Categories] Fetching...",
      );

      const result =
        await getMedicineCategories();

      console.log(
        "[Medicine Categories] Service result:",
        result,
      );

      // React Query MUST receive a value.
      if (!result) {
        return [];
      }

      if (!Array.isArray(result)) {
        console.error(
          "[Medicine Categories] Invalid result:",
          result,
        );

        return [];
      }

      return result;
    },

    initialData: [],

    staleTime: 30_000,
  });

  async function refresh() {
    await queryClient.invalidateQueries({
      queryKey:
        MEDICINE_CATEGORIES_QUERY_KEY,
    });
  }

  return {
    categories: query.data ?? [],

    loading: query.isLoading,

    error:
      query.error instanceof Error
        ? query.error.message
        : null,

    refresh,

    refetch: query.refetch,

    isRefreshing: query.isFetching && !query.isLoading,
  };
}