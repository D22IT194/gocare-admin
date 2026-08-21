'use client';

import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  getFacilityDepartments,
} from '../services/facility-department-service';

import type {
  FacilityDepartment,
} from '../types/facility-department';

export function useFacilityDepartments(
  facilityId?: string,
) {
  const [
    departments,
    setDepartments,
  ] = useState<
    FacilityDepartment[]
  >([]);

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

  const loadDepartments =
    useCallback(
      async () => {
        if (!facilityId) {
          setDepartments(
            [],
          );

          setLoading(
            false,
          );

          return;
        }

        try {
          setLoading(
            true,
          );

          setError(
            null,
          );

          const result =
            await getFacilityDepartments(
              facilityId,
            );

          setDepartments(
            result,
          );
        } catch (error) {
          console.error(
            'Failed to load facility departments:',
            error,
          );

          setError(
            error instanceof Error
              ? error.message
              : 'Unable to load departments.',
          );
        } finally {
          setLoading(
            false,
          );
        }
      },
      [
        facilityId,
      ],
    );

  useEffect(() => {
    void loadDepartments();
  }, [
    loadDepartments,
  ]);

  return {
    departments,

    loading,

    error,

    reload:
      loadDepartments,
  };
}