'use client';

import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  createFacilityType,
  deleteFacilityType,
  getFacilityTypes,
  updateFacilityType,
} from '../services/facility-type-service';

import type {
  FacilityType,
  FacilityTypeInput,
} from '../types/facility-type';

export function useFacilityTypes(activeOnly = false) {
  const [types, setTypes] = useState<FacilityType[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await getFacilityTypes(activeOnly);
      setTypes(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Unable to load facility types.',
      );
    } finally {
      setLoading(false);
    }
  }, [activeOnly]);

  useEffect(() => {
    void load();
  }, [load]);

  async function create(input: FacilityTypeInput) {
    const created = await createFacilityType(input);
    await load();
    return created;
  }

  async function update(
    typeId: string,
    input: Partial<FacilityTypeInput>,
  ) {
    const updated = await updateFacilityType(typeId, input);
    await load();
    return updated;
  }

  async function remove(typeId: string) {
    await deleteFacilityType(typeId);
    await load();
  }

  return {
    types,
    loading,
    error,
    reload: load,
    create,
    update,
    remove,
  };
}
