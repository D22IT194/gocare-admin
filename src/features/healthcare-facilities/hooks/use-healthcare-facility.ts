'use client';

import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  getHealthcareFacility,
  getHealthcareFacilities,
} from '../services/healthcare-facility-service';

import type {
  GetHealthcareFacilitiesParams,
  HealthcareFacility,
  HealthcareFacilityListResponse,
} from '../types/healthcare-facility';

// ============================================================
// SINGLE FACILITY
// ============================================================

export function useHealthcareFacility(
  facilityId?: string,
) {
  // ==========================================================
  // STATE
  // ==========================================================

  const [
    facility,
    setFacility,
  ] = useState<HealthcareFacility | null>(
    null,
  );

  const [
    loading,
    setLoading,
  ] = useState<boolean>(
    false,
  );

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  // ==========================================================
  // LOAD FACILITY
  // ==========================================================

  const loadFacility =
    useCallback(
      async () => {
        if (!facilityId) {
          setFacility(null);
          setLoading(false);
          setError(null);
          return;
        }

        setError(null);
        setFacility((current) => {
          if (!current) {
            setLoading(true);
          }

          return current;
        });

        try {
          const result =
            await getHealthcareFacility(
              facilityId,
            );

          setFacility(result);
        } catch (error) {
          console.error(
            'Failed to load healthcare facility:',
            error,
          );

          setFacility(null);

          setError(
            error instanceof Error
              ? error.message
              : 'Failed to load healthcare facility.',
          );
        } finally {
          setLoading(false);
        }
      },
      [facilityId],
    );

  // ==========================================================
  // INITIAL LOAD
  // ==========================================================

  useEffect(() => {
    void loadFacility();
  }, [
    loadFacility,
  ]);

  // ==========================================================
  // RETURN
  // ==========================================================

  return {
    facility,
    loading,
    error,
    reload: loadFacility,
  };
}

// ============================================================
// ALL FACILITIES
// ============================================================

export function useHealthcareFacilities(
  params: GetHealthcareFacilitiesParams = {},
) {
  // ==========================================================
  // STATE
  // ==========================================================

  const [
    data,
    setData,
  ] =
    useState<HealthcareFacilityListResponse | null>(
      null,
    );

  const [
    loading,
    setLoading,
  ] = useState<boolean>(
    true,
  );

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  // ==========================================================
  // STABLE PARAMS
  //
  // Prevents repeated requests when the page
  // creates a new params object on every render.
  // ==========================================================

  const paramsKey =
    JSON.stringify(params);

  // ==========================================================
  // LOAD FACILITIES
  // ==========================================================

  const loadFacilities =
    useCallback(
      async () => {
        setLoading(true);
        setError(null);

        try {
          const parsedParams =
            JSON.parse(
              paramsKey,
            ) as GetHealthcareFacilitiesParams;

          const result =
            await getHealthcareFacilities(
              parsedParams,
            );

          setData(result);
        } catch (error) {
          console.error(
            'Failed to load healthcare facilities:',
            error,
          );

          setData(null);

          setError(
            error instanceof Error
              ? error.message
              : 'Failed to load healthcare facilities.',
          );
        } finally {
          setLoading(false);
        }
      },
      [paramsKey],
    );

  // ==========================================================
  // INITIAL LOAD / PARAMETER CHANGE
  // ==========================================================

  useEffect(() => {
    void loadFacilities();
  }, [
    loadFacilities,
  ]);

  // ==========================================================
  // SAFE PAGINATION
  //
  // The API response may not have arrived on the
  // first render. Therefore pagination must NEVER
  // be null.
  // ==========================================================

  const pagination =
    data?.pagination ?? {
      page:
        params.page ?? 1,

      pageSize:
        params.pageSize ?? 10,

      total: 0,

      totalPages: 0,
    };

  // ==========================================================
  // RETURN
  // ==========================================================

  return {
    // Complete API response
    data,

    // Facility list
    facilities:
      data?.data ?? [],

    // Always available pagination object
    pagination,

    // Loading state
    loading,

    // Error message
    error,

    // Manual reload
    reload: loadFacilities,
  };
}