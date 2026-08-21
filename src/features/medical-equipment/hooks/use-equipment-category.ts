'use client';

import {
  useCallback,
  useEffect,
  useState,
} from 'react';

import {
  getEquipmentCategory,
} from '../services/equipment-category-service';

import type {
  EquipmentCategory,
} from '../types/equipment-category';

export function useEquipmentCategory(
  categoryId: string,
) {
  const [category, setCategory] =
    useState<EquipmentCategory | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const loadCategory =
    useCallback(async () => {
      if (!categoryId) {
        setCategory(null);
        setError(
          'Category ID is required.',
        );
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        const result =
          await getEquipmentCategory(
            categoryId,
          );

        setCategory(result);
      } catch (error) {
        console.error(
          'Failed to load medical equipment category:',
          error,
        );

        setCategory(null);

        setError(
          error instanceof Error
            ? error.message
            : 'Unable to load medical equipment category.',
        );
      } finally {
        setLoading(false);
      }
    }, [categoryId]);

  useEffect(() => {
    void loadCategory();
  }, [loadCategory]);

  return {
    category,
    loading,
    error,
    refresh: loadCategory,
  };
}