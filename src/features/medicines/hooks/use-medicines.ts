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
    createMedicine,
    deleteMedicine,
    getMedicines,
    updateMedicine,
    type GetMedicinesParams,
    } from "../services/medicine-service";

    import type { Medicine } from "../types/medicine";

    const MEDICINES_QUERY_KEY = [
    "medicines",
    ];

    export function useMedicines(
    params: GetMedicinesParams = {},
    ) {
    const queryClient =
        useQueryClient();

    const queryParams = useMemo(
        () => params,
        [
        params.page,
        params.pageSize,
        params.search,
        params.categoryId,
        params.isActive,
        params.isFeatured,
        ],
    );

    const query = useQuery({
        queryKey: [
        ...MEDICINES_QUERY_KEY,
        queryParams,
        ],

        queryFn: () =>
        getMedicines(queryParams),

        placeholderData: (
        previousData,
        ) => previousData,
    });

    const createMutation =
        useMutation({
        mutationFn: (
            data: Partial<Medicine>,
        ) =>
            createMedicine(data),

        onSuccess: () => {
            queryClient.invalidateQueries({
            queryKey:
                MEDICINES_QUERY_KEY,
            });
        },
        });

    const updateMutation =
        useMutation({
        mutationFn: ({
            medicineId,
            data,
        }: {
            medicineId: string;
            data: Partial<Medicine>;
        }) =>
            updateMedicine(
            medicineId,
            data,
            ),

        onSuccess: () => {
            queryClient.invalidateQueries({
            queryKey:
                MEDICINES_QUERY_KEY,
            });
        },
        });

    const deleteMutation =
        useMutation({
        mutationFn: deleteMedicine,

        onSuccess: () => {
            queryClient.invalidateQueries({
            queryKey:
                MEDICINES_QUERY_KEY,
            });
        },
        });

    const refresh = useCallback(
        async () => {
        await queryClient.invalidateQueries({
            queryKey:
            MEDICINES_QUERY_KEY,
        });
        },
        [queryClient],
    );

    return {
        medicines:
        query.data?.items ?? [],

        total:
        query.data?.total ?? 0,

        page:
        query.data?.page ??
        queryParams.page ??
        1,

        pageSize:
        query.data?.pageSize ??
        queryParams.pageSize ??
        20,

        totalPages:
        query.data?.totalPages ?? 0,

        loading: query.isLoading,

        fetching: query.isFetching,

        error:
        query.error instanceof Error
            ? query.error.message
            : null,

        refresh,

        createMedicine:
        createMutation.mutateAsync,

        updateMedicine:
        updateMutation.mutateAsync,

        deleteMedicine:
        deleteMutation.mutateAsync,

        creating:
        createMutation.isPending,

        updating:
        updateMutation.isPending,

        deleting:
        deleteMutation.isPending,
    };
    }