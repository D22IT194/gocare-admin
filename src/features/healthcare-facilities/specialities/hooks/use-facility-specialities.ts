'use client';

import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  getFacilitySpecialities,
} from '../services/facility-speciality-service';

import type {
  FacilitySpeciality,
} from '../types/facility-speciality';

export function useFacilitySpecialities(
  facilityId: string,
) {
  const [
    specialities,
    setSpecialities,
  ] = useState<
    FacilitySpeciality[]
  >([]);

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<
    string | null
  >(null);

  const load =
    useCallback(
      async () => {
        try {
          setLoading(
            true,
          );

          setError(null);

          const data =
            await getFacilitySpecialities(
              facilityId,
            );

          setSpecialities(
            data,
          );
        } catch (error) {
          setError(
            error instanceof Error
              ? error.message
              : 'Unable to load facility specialities.',
          );
        } finally {
          setLoading(
            false,
          );
        }
      },
      [facilityId],
    );

  useEffect(() => {
    if (!facilityId) {
      return;
    }

    void load();
  }, [
    facilityId,
    load,
  ]);

  return {
    specialities,
    loading,
    error,
    reload: load,
  };
}