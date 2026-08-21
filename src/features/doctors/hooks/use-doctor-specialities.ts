'use client';

import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  activateDoctorSpeciality,
  deactivateDoctorSpeciality,
  deleteDoctorSpeciality,
  getDoctorSpecialities,
} from '../services/speciality-service';

import type {
  DoctorSpeciality,
  GetDoctorSpecialitiesParams,
} from '../specialities/types/speciality';

const PAGE_SIZE = 20;

export function useDoctorSpecialities() {
  const [
    specialities,
    setSpecialities,
  ] = useState<DoctorSpeciality[]>(
    [],
  );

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
    setSearchState,
  ] = useState('');

  const [
    active,
    setActiveState,
  ] = useState<
    boolean | undefined
  >(undefined);

  const [
    page,
    setPageState,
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

  const loadSpecialities =
    useCallback(
      async () => {
        try {
          setLoading(true);
          setError(null);

          const params:
              GetDoctorSpecialitiesParams =
            {
              search,
              active,
              page,
              pageSize:
                PAGE_SIZE,
            };

          const response =
            await getDoctorSpecialities(
              params,
            );

          setSpecialities(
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

          setTotalPages(
            Number(
              response.pagination
                .totalPages,
            ) || 0,
          );
        } catch (error) {
          console.error(
            'Failed to load doctor specialities:',
            error,
          );

          setSpecialities([]);

          setError(
            error instanceof Error
              ? error.message
              : 'Unable to load doctor specialities.',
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
    void loadSpecialities();
  }, [
    loadSpecialities,
  ]);

  const setSearch =
    useCallback(
      (value: string) => {
        setSearchState(value);
        setPageState(1);
      },
      [],
    );

  const setActive =
    useCallback(
      (
        value:
          | boolean
          | undefined,
      ) => {
        setActiveState(value);
        setPageState(1);
      },
      [],
    );

  const setPage =
    useCallback(
      (nextPage: number) => {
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

        setPageState(
          nextPage,
        );
      },
      [
        totalPages,
      ],
    );

  const toggleStatus =
    useCallback(
      async (
        speciality: DoctorSpeciality,
      ) => {
        try {
          setActionLoadingId(
            speciality.id,
          );

          if (
            speciality.isActive
          ) {
            await deactivateDoctorSpeciality(
              speciality.id,
            );
          } else {
            await activateDoctorSpeciality(
              speciality.id,
            );
          }

          await loadSpecialities();
        } catch (error) {
          console.error(
            'Failed to update speciality status:',
            error,
          );

          setError(
            error instanceof Error
              ? error.message
              : 'Unable to update speciality status.',
          );

          throw error;
        } finally {
          setActionLoadingId(
            null,
          );
        }
      },
      [
        loadSpecialities,
      ],
    );

  const remove =
    useCallback(
      async (
        speciality: DoctorSpeciality,
      ) => {
        try {
          setActionLoadingId(
            speciality.id,
          );

          await deleteDoctorSpeciality(
            speciality.id,
          );

          await loadSpecialities();
        } catch (error) {
          console.error(
            'Failed to delete speciality:',
            error,
          );

          throw error;
        } finally {
          setActionLoadingId(
            null,
          );
        }
      },
      [
        loadSpecialities,
      ],
    );

  const refresh =
    useCallback(
      async () => {
        await loadSpecialities();
      },
      [
        loadSpecialities,
      ],
    );

  return {
    specialities,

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

    remove,

    refresh,
  };
}