'use client';

import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  onAuthStateChanged,
  type User,
} from 'firebase/auth';

import {
  firebaseAuth,
} from '@/lib/firebase/auth';

import {
  activateMedicalEquipment,
  deactivateMedicalEquipment,
  deleteMedicalEquipment,
  getMedicalEquipment,
} from '../services/medical-equipment-service';

import type {
  GetMedicalEquipmentParams,
  MedicalEquipment,
} from '../types/medical-equipment';

// ============================================================
// CONSTANTS
// ============================================================

const PAGE_SIZE = 20;

// ============================================================
// HOOK
// ============================================================

export function useMedicalEquipment() {

  // ==========================================================
  // DATA
  // ==========================================================

  const [
    equipment,
    setEquipment,
  ] = useState<MedicalEquipment[]>([]);

  // ==========================================================
  // AUTH
  // ==========================================================

  const [
    authUser,
    setAuthUser,
  ] = useState<User | null>(
    firebaseAuth.currentUser,
  );

  const [
    authLoading,
    setAuthLoading,
  ] = useState(true);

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
  ] = useState<string | null>(null);

  // ==========================================================
  // SEARCH
  // ==========================================================

  const [
    search,
    setSearchState,
  ] = useState('');

  // ==========================================================
  // CATEGORY
  // ==========================================================

  const [
    category,
    setCategoryState,
  ] = useState('');

  // ==========================================================
  // ACTIVE FILTER
  // ==========================================================

  const [
    active,
    setActiveState,
  ] = useState<boolean | string | undefined>(
    undefined,
  );

  // ==========================================================
  // FEATURED FILTER
  // ==========================================================

  const [
    featured,
    setFeaturedState,
  ] = useState<boolean | undefined>(
    undefined,
  );

  // ==========================================================
  // SPONSORED FILTER
  // ==========================================================

  const [
    sponsored,
    setSponsoredState,
  ] = useState<boolean | undefined>(
    undefined,
  );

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
  // AUTH STATE
  // ==========================================================

  useEffect(() => {
    const unsubscribe =
      onAuthStateChanged(
        firebaseAuth,
        (user) => {
          setAuthUser(user);
          setAuthLoading(false);
        },
      );

    return unsubscribe;
  }, []);

  // ==========================================================
  // LOAD EQUIPMENT
  // ==========================================================

  const loadEquipment =
    useCallback(
      async () => {

        // ------------------------------------------------------
        // WAIT FOR AUTH
        // ------------------------------------------------------

        if (authLoading) {
          return;
        }

        // ------------------------------------------------------
        // NO USER
        // ------------------------------------------------------

        if (!authUser) {
          setEquipment([]);
          setTotal(0);
          setTotalPages(0);

          setLoading(false);

          setError(
            'You are not authenticated.',
          );

          return;
        }

        try {
          setLoading(true);
          setError(null);

          // ----------------------------------------------------
          // PARAMS
          // ----------------------------------------------------

          const params:
            GetMedicalEquipmentParams = {
            search,

            category,

            active,

            featured,

            sponsored,

            page,

            pageSize:
              PAGE_SIZE,
          };

          // ----------------------------------------------------
          // API
          // ----------------------------------------------------

          const response =
            await getMedicalEquipment(
              params,
            );

          // ----------------------------------------------------
          // DATA
          // ----------------------------------------------------

          setEquipment(
            Array.isArray(
              response.data,
            )
              ? response.data
              : [],
          );

          // ----------------------------------------------------
          // PAGINATION
          // ----------------------------------------------------

          setTotal(
            Number(
              response.pagination?.total ??
              0,
            ),
          );

          setTotalPages(
            Number(
              response.pagination?.totalPages ??
              0,
            ),
          );

        } catch (error) {
          console.error(
            'Failed to load medical equipment:',
            error,
          );

          setEquipment([]);

          setTotal(0);
          setTotalPages(0);

          setError(
            error instanceof Error
              ? error.message
              : 'Unable to load medical equipment.',
          );
        } finally {
          setLoading(false);
        }
      },
      [
        authLoading,
        authUser,
        search,
        category,
        active,
        featured,
        sponsored,
        page,
      ],
    );

  // ==========================================================
  // INITIAL / FILTER / PAGE LOAD
  // ==========================================================

  useEffect(() => {
    if (!authLoading) {
      void loadEquipment();
    }
  }, [
    authLoading,
    loadEquipment,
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
  // CATEGORY
  // ==========================================================

  const setCategory =
    useCallback(
      (value: string) => {
        setCategoryState(value);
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
  // FEATURED
  // ==========================================================

  const setFeatured =
    useCallback(
      (
        value:
          | boolean
          | undefined,
      ) => {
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
      (
        value:
          | boolean
          | undefined,
      ) => {
        setSponsoredState(value);
        setPageState(1);
      },
      [],
    );

  // ==========================================================
  // PAGE
  // ==========================================================

  const setPage =
    useCallback(
      (value: number) => {
        if (value < 1) {
          return;
        }

        setPageState(value);
      },
      [],
    );

  // ==========================================================
  // TOGGLE ACTIVE STATUS
  // ==========================================================

  const toggleStatus =
    useCallback(
      async (
        item: MedicalEquipment,
      ) => {
        try {
          setActionLoadingId(
            item.id,
          );

          if (
            item.isActive
          ) {
            await deactivateMedicalEquipment(
              item.id,
            );
          } else {
            await activateMedicalEquipment(
              item.id,
            );
          }

          await loadEquipment();

        } catch (error) {
          console.error(
            'Failed to update medical equipment status:',
            error,
          );

          setError(
            error instanceof Error
              ? error.message
              : 'Unable to update medical equipment status.',
          );
        } finally {
          setActionLoadingId(
            null,
          );
        }
      },
      [
        loadEquipment,
      ],
    );

  // ==========================================================
  // DELETE
  // ==========================================================

  const removeEquipment =
    useCallback(
      async (
        equipmentId: string,
      ) => {
        try {
          setActionLoadingId(
            equipmentId,
          );

          await deleteMedicalEquipment(
            equipmentId,
          );

          setEquipment(
            (current) =>
              current.filter(
                (item) =>
                  item.id !==
                  equipmentId,
              ),
          );

          setTotal(
            (current) =>
              Math.max(
                0,
                current - 1,
              ),
          );

        } catch (error) {
          console.error(
            'Failed to delete medical equipment:',
            error,
          );

          throw error;

        } finally {
          setActionLoadingId(
            null,
          );
        }
      },
      [],
    );

  // ==========================================================
  // CLEAR FILTERS
  // ==========================================================

  const clearFilters =
    useCallback(() => {
      setSearchState('');
      setCategoryState('');

      setActiveState(
        undefined,
      );

      setFeaturedState(
        undefined,
      );

      setSponsoredState(
        undefined,
      );

      setPageState(1);
    }, []);

  // ==========================================================
  // REFRESH
  // ==========================================================

  const refresh =
    useCallback(
      async () => {
        if (
          authLoading ||
          !authUser
        ) {
          return;
        }

        await loadEquipment();
      },
      [
        authLoading,
        authUser,
        loadEquipment,
      ],
    );

  // ==========================================================
  // RETURN
  // ==========================================================

  return {

    // DATA
    equipment,

    // AUTH
    authUser,
    authLoading,

    // STATE
    loading,
    error,

    // FILTERS
    search,
    setSearch,

    category,
    setCategory,

    active,
    setActive,

    featured,
    setFeatured,

    sponsored,
    setSponsored,

    // PAGINATION
    page,
    setPage,

    total,
    totalPages,

    pageSize:
      PAGE_SIZE,

    // ACTION
    actionLoadingId,

    toggleStatus,

    removeEquipment,

    // FILTER ACTIONS
    clearFilters,

    // REFRESH
    refresh,
  };
}