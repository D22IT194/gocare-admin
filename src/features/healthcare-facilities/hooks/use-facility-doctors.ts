'use client';

import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';

import {
  assignDoctorToFacility,
  getFacilityDoctors,
  removeDoctorFromFacility,
  updateFacilityDoctor,
} from '../services/facility-doctor-service';

import type {
  FacilityDoctor,
  AssignFacilityDoctorInput,
  UpdateFacilityDoctorInput,
} from '../types/facility-doctor';

// ============================================================
// QUERY KEYS
// ============================================================

export const facilityDoctorQueryKeys = {
  all: ['facility-doctors'] as const,

  byFacility: (
    facilityId: string,
  ) =>
    [
      'facility-doctors',
      'facility',
      facilityId,
    ] as const,
};

// ============================================================
// GET
// ============================================================

export function useFacilityDoctors(
  facilityId?: string,
) {
  const query =
    useQuery<
      FacilityDoctor[],
      Error
    >({
      queryKey:
        facilityId
          ? facilityDoctorQueryKeys.byFacility(
              facilityId,
            )
          : facilityDoctorQueryKeys.all,

      queryFn: () => {
        if (!facilityId) {
          return [];
        }

        return getFacilityDoctors(
          facilityId,
        );
      },

      enabled:
        Boolean(facilityId),

      staleTime:
        30 * 1000,

      placeholderData: [],
    });

  return {
    doctors:
      query.data ?? [],

    loading:
      query.isLoading,

    error:
      query.error?.message ??
      null,

    reload: async () => {
      await query.refetch();
    },

    isFetching:
      query.isFetching,

    isError:
      query.isError,

    isSuccess:
      query.isSuccess,
  };
}

// ============================================================
// ASSIGN
// ============================================================

export function useAssignDoctorToFacility(
  facilityId: string,
) {
  const queryClient =
    useQueryClient();

  return useMutation<
    FacilityDoctor,
    Error,
    AssignFacilityDoctorInput
  >({
    mutationFn:
      (input) =>
        assignDoctorToFacility(
          facilityId,
          input,
        ),

    onSuccess:
      async () => {
        await queryClient.invalidateQueries({
          queryKey:
            facilityDoctorQueryKeys.byFacility(
              facilityId,
            ),
        });
      },
  });
}

// ============================================================
// UPDATE
// ============================================================

export function useUpdateFacilityDoctor(
  facilityId: string,
) {
  const queryClient =
    useQueryClient();

  return useMutation<
    FacilityDoctor,
    Error,
    {
      assignmentId: string;
      data: UpdateFacilityDoctorInput;
    }
  >({
    mutationFn:
      ({
        assignmentId,
        data,
      }) =>
        updateFacilityDoctor(
          facilityId,
          assignmentId,
          data,
        ),

    onSuccess:
      async () => {
        await queryClient.invalidateQueries({
          queryKey:
            facilityDoctorQueryKeys.byFacility(
              facilityId,
            ),
        });
      },
  });
}

// ============================================================
// REMOVE
// ============================================================

export function useRemoveDoctorFromFacility(
  facilityId: string,
) {
  const queryClient =
    useQueryClient();

  return useMutation<
    void,
    Error,
    string
  >({
    mutationFn:
      (assignmentId) =>
        removeDoctorFromFacility(
          facilityId,
          assignmentId,
        ),

    onSuccess:
      async () => {
        await queryClient.invalidateQueries({
          queryKey:
            facilityDoctorQueryKeys.byFacility(
              facilityId,
            ),
        });
      },
  });
}

// ============================================================
// PREFETCH
// ============================================================

export function usePrefetchFacilityDoctors() {
  const queryClient =
    useQueryClient();

  return (
    facilityId: string,
  ) =>
    queryClient.prefetchQuery({
      queryKey:
        facilityDoctorQueryKeys.byFacility(
          facilityId,
        ),

      queryFn: () =>
        getFacilityDoctors(
          facilityId,
        ),

      staleTime:
        30 * 1000,
    });
}

// ============================================================
// INVALIDATE
// ============================================================

export function useInvalidateFacilityDoctors() {
  const queryClient =
    useQueryClient();

  return (
    facilityId: string,
  ) =>
    queryClient.invalidateQueries({
      queryKey:
        facilityDoctorQueryKeys.byFacility(
          facilityId,
        ),
    });
}