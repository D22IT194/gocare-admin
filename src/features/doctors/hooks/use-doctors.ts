'use client';

import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  activateDoctor,
  deactivateDoctor,
  deleteDoctor,
  featureDoctor,
  getDoctor,
  getDoctors,
  sponsorDoctor,
  unfeatureDoctor,
  unverifyDoctor,
  unsponsorDoctor,
  verifyDoctor,
} from '../services/doctor-service';
import { toast } from 'sonner';

import type {
  Doctor,
  GetDoctorsParams,
} from '../types/doctor';

// ============================================================
// CONSTANTS
// ============================================================

const PAGE_SIZE = 20;

// ============================================================
// HOOK
// ============================================================

export function useDoctors() {
  // ==========================================================
  // DATA
  // ==========================================================

  const [
    doctors,
    setDoctors,
  ] = useState<Doctor[]>([]);

  // ==========================================================
  // LOADING
  // ==========================================================

  const [
    loading,
    setLoading,
  ] = useState(true);

  // ==========================================================
  // ERROR
  // ==========================================================

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  // ==========================================================
  // SEARCH
  // ==========================================================

  const [
    search,
    setSearchState,
  ] = useState('');

  // ==========================================================
  // SPECIALITY FILTER
  // ==========================================================

  const [
    specialityId,
    setSpecialityIdState,
  ] = useState('');

  // ==========================================================
  // ACTIVE FILTER
  // ==========================================================

  const [
    active,
    setActiveState,
  ] = useState<
    boolean | string | undefined
  >(undefined);

  // ==========================================================
  // VERIFIED FILTER
  // ==========================================================

  const [
    verified,
    setVerifiedState,
  ] = useState<
    boolean | undefined
  >(undefined);

  // ==========================================================
  // FEATURED FILTER
  // ==========================================================

  const [
    featured,
    setFeaturedState,
  ] = useState(false);

  // ==========================================================
  // SPONSORED FILTER
  // ==========================================================

  const [
    sponsored,
    setSponsoredState,
  ] = useState(false);

  // ==========================================================
  // PAGINATION
  // ==========================================================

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

  // ==========================================================
  // ACTION LOADING
  // ==========================================================

  const [
    actionLoadingId,
    setActionLoadingId,
  ] = useState<string | null>(
    null,
  );

  // ==========================================================
  // LOAD DOCTORS
  // ==========================================================

  const loadDoctors =
    useCallback(
      async () => {
        try {
          setLoading(true);
          setError(null);

          const params: GetDoctorsParams =
            {
              search,

              specialityId:
                specialityId || undefined,

              active,

              verified,

              featured:
                featured || undefined,

              sponsored:
                sponsored || undefined,

              page,

              pageSize:
                PAGE_SIZE,

              sortBy:
                'createdAt',

              sortOrder:
                'desc',
            };

          const response =
            await getDoctors(
              params,
            );

          setDoctors(
            Array.isArray(
              response.data,
            )
              ? response.data
              : [],
          );

          setTotal(
            Number(
              response.pagination
                ?.total,
            ) || 0,
          );

          setTotalPages(
            Number(
              response.pagination
                ?.totalPages,
            ) || 0,
          );

          // --------------------------------------------------
          // IMPORTANT
          // --------------------------------------------------
          // Do not blindly set page from the API here.
          //
          // If the user changes a filter and page becomes
          // invalid, the API can return a different page.
          // Keeping page controlled locally prevents loops.
          // --------------------------------------------------
        } catch (error) {
          console.error(
            'Failed to load doctors:',
            error,
          );

          setDoctors([]);

          setTotal(0);

          setTotalPages(0);

          setError(
            error instanceof Error
              ? error.message
              : 'Unable to load doctors.',
          );
        } finally {
          setLoading(false);
        }
      },
      [
        search,
        specialityId,
        active,
        verified,
        featured,
        sponsored,
        page,
      ],
    );

  // ==========================================================
  // INITIAL / FILTER / PAGE LOAD
  // ==========================================================

  useEffect(() => {
    void loadDoctors();
  }, [
    loadDoctors,
  ]);

  // ==========================================================
  // SEARCH
  // ==========================================================

  const setSearch =
    useCallback(
      (value: string) => {
        setSearchState(value);

        setPageState(1);
      },
      [],
    );

  // ==========================================================
  // SPECIALITY
  // ==========================================================

  const setSpecialityId =
    useCallback(
      (value: string) => {
        setSpecialityIdState(
          value,
        );

        setPageState(1);
      },
      [],
    );

  // ==========================================================
  // ACTIVE
  // ==========================================================

  const setActive =
    useCallback(
      (
        value:
          | boolean
          | string
          | undefined,
      ) => {
        setActiveState(value);

        setPageState(1);
      },
      [],
    );

  // ==========================================================
  // VERIFIED
  // ==========================================================

  const setVerified =
    useCallback(
      (
        value:
          | boolean
          | undefined,
      ) => {
        setVerifiedState(
          value,
        );

        setPageState(1);
      },
      [],
    );

  // ==========================================================
  // FEATURED
  // ==========================================================

  const setFeatured =
    useCallback(
      (value: boolean) => {
        setFeaturedState(value);

        setPageState(1);
      },
      [],
    );

  // ==========================================================
  // SPONSORED
  // ==========================================================

  const setSponsored =
    useCallback(
      (value: boolean) => {
        setSponsoredState(
          value,
        );

        setPageState(1);
      },
      [],
    );

  // ==========================================================
  // PAGE
  // ==========================================================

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

  // ==========================================================
  // CLEAR FILTERS
  // ==========================================================

  const clearFilters =
    useCallback(() => {
      setSearchState('');

      setSpecialityIdState('');

      setActiveState(undefined);

      setVerifiedState(undefined);

      setFeaturedState(false);

      setSponsoredState(false);

      setPageState(1);
    }, []);

  // ==========================================================
  // REFRESH
  // ==========================================================

  const refresh =
    useCallback(
      async () => {
        await loadDoctors();
      },
      [
        loadDoctors,
      ],
    );

  // ==========================================================
  // TOGGLE ACTIVE STATUS
  // ==========================================================

  const toggleStatus =
    useCallback(
      async (
        doctor: Doctor,
      ) => {
        try {
          setActionLoadingId(
            doctor.id,
          );

          setError(null);

          if (
            doctor.isActive
          ) {
            await deactivateDoctor(
              doctor.id,
            );
            toast.success("Doctor deactivated.");
          } else {
            await activateDoctor(
              doctor.id,
            );
            toast.success("Doctor activated.");
          }

          await loadDoctors();
        } catch (error) {
          console.error(
            'Failed to update doctor status:',
            error,
          );

          const msg =
            error instanceof Error
              ? error.message
              : 'Unable to update doctor status.';
          setError(msg);
          toast.error(msg);
        } finally {
          setActionLoadingId(
            null,
          );
        }
      },
      [
        loadDoctors,
      ],
    );

  // ==========================================================
  // TOGGLE VERIFICATION
  // ==========================================================

  const toggleVerification =
    useCallback(
      async (
        doctor: Doctor,
      ) => {
        try {
          setActionLoadingId(
            doctor.id,
          );

          setError(null);

          if (
            doctor.isVerified
          ) {
            await unverifyDoctor(
              doctor.id,
            );
            toast.success("Doctor unverified.");
          } else {
            await verifyDoctor(
              doctor.id,
            );
            toast.success("Doctor marked as verified.");
          }

          await loadDoctors();
        } catch (error) {
          console.error(
            'Failed to update doctor verification:',
            error,
          );

          const msg =
            error instanceof Error
              ? error.message
              : 'Unable to update doctor verification.';
          setError(msg);
          toast.error(msg);
        } finally {
          setActionLoadingId(
            null,
          );
        }
      },
      [
        loadDoctors,
      ],
    );

  // ==========================================================
  // TOGGLE FEATURED
  // ==========================================================

  const toggleFeatured =
    useCallback(
      async (
        doctor: Doctor,
      ) => {
        try {
          setActionLoadingId(
            doctor.id,
          );

          setError(null);

          if (
            doctor.isFeatured
          ) {
            await unfeatureDoctor(
              doctor.id,
            );
            toast.success("Doctor removed from featured.");
          } else {
            await featureDoctor(
              doctor.id,
            );
            toast.success("Doctor marked as featured.");
          }

          await loadDoctors();
        } catch (error) {
          console.error(
            'Failed to update doctor featured status:',
            error,
          );

          const msg =
            error instanceof Error
              ? error.message
              : 'Unable to update doctor featured status.';
          setError(msg);
          toast.error(msg);
        } finally {
          setActionLoadingId(
            null,
          );
        }
      },
      [
        loadDoctors,
      ],
    );

  // ==========================================================
  // TOGGLE SPONSORED
  // ==========================================================

  const toggleSponsored =
    useCallback(
      async (
        doctor: Doctor,
      ) => {
        try {
          setActionLoadingId(
            doctor.id,
          );

          setError(null);

          if (
            doctor.isSponsored
          ) {
            await unsponsorDoctor(
              doctor.id,
            );
          } else {
            await sponsorDoctor(
              doctor.id,
            );
          }

          await loadDoctors();
        } catch (error) {
          console.error(
            'Failed to update doctor sponsored status:',
            error,
          );

          setError(
            error instanceof Error
              ? error.message
              : 'Unable to update doctor sponsored status.',
          );
        } finally {
          setActionLoadingId(
            null,
          );
        }
      },
      [
        loadDoctors,
      ],
    );

  // ==========================================================
  // GET SINGLE DOCTOR
  // ==========================================================

  const remove =
    useCallback(
      async (
        doctor: Doctor,
      ) => {
        try {
          setActionLoadingId(
            doctor.id,
          );

          setError(null);

          await deleteDoctor(
            doctor.id,
          );

          toast.success("Doctor deleted successfully.");
          await loadDoctors();
        } catch (error) {
          console.error(
            'Failed to delete doctor:',
            error,
          );

          const msg =
            error instanceof Error
              ? error.message
              : 'Unable to delete doctor.';
          toast.error(msg);
          throw error;
        } finally {
          setActionLoadingId(
            null,
          );
        }
      },
      [
        loadDoctors,
      ],
    );

  const loadDoctor =
    useCallback(
      async (
        doctorId: string,
      ): Promise<Doctor> => {
        return getDoctor(
          doctorId,
        );
      },
      [],
    );

  // ==========================================================
  // RETURN
  // ==========================================================

  return {
    // --------------------------------------------------------
    // DATA
    // --------------------------------------------------------

    doctors,

    // --------------------------------------------------------
    // STATE
    // --------------------------------------------------------

    loading,

    error,

    // --------------------------------------------------------
    // SEARCH
    // --------------------------------------------------------

    search,

    setSearch,

    // --------------------------------------------------------
    // SPECIALITY
    // --------------------------------------------------------

    specialityId,

    setSpecialityId,

    // --------------------------------------------------------
    // ACTIVE
    // --------------------------------------------------------

    active,

    setActive,

    // --------------------------------------------------------
    // VERIFIED
    // --------------------------------------------------------

    verified,

    setVerified,

    // --------------------------------------------------------
    // FEATURED
    // --------------------------------------------------------

    featured,

    setFeatured,

    // --------------------------------------------------------
    // SPONSORED
    // --------------------------------------------------------

    sponsored,

    setSponsored,

    // --------------------------------------------------------
    // PAGINATION
    // --------------------------------------------------------

    page,

    setPage,

    pageSize:
      PAGE_SIZE,

    total,

    totalPages,

    // --------------------------------------------------------
    // ACTION
    // --------------------------------------------------------

    actionLoadingId,

    toggleStatus,

    toggleVerification,

    toggleFeatured,

    toggleSponsored,

    remove,

    // --------------------------------------------------------
    // SINGLE DOCTOR
    // --------------------------------------------------------

    loadDoctor,

    // --------------------------------------------------------
    // FILTERS
    // --------------------------------------------------------

    clearFilters,

    // --------------------------------------------------------
    // REFRESH
    // --------------------------------------------------------

    refresh,
  };
}