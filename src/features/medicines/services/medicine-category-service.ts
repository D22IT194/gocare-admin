import {
  adminFetch,
} from '@/lib/api/admin-fetch';

import type {
  MedicineCategory,
} from '../types/medicine-category';

// ============================================================
// GET CATEGORIES
// ============================================================

export async function getMedicineCategories(
  search = '',
) {
  const query =
    search.trim()
      ? `?search=${encodeURIComponent(
          search.trim(),
        )}`
      : '';

  return adminFetch<{
    success: boolean;
    data: MedicineCategory[];
  }>(
    `/api/admin/medicines/categories${query}`,
  );
}

// ============================================================
// CREATE
// ============================================================

export async function createMedicineCategory(
  data: {
    name: string;
    description?: string;
    imageUrl?: string;
  },
) {
  return adminFetch<{
    success: boolean;
    message: string;
    data: {
      id: string;
    };
  }>(
    '/api/admin/medicines/categories',
    {
      method: 'POST',

      headers: {
        'Content-Type':
          'application/json',
      },

      body: JSON.stringify(
        data,
      ),
    },
  );
}

// ============================================================
// UPDATE
// ============================================================

export async function updateMedicineCategory(
  categoryId: string,
  data: {
    name?: string;
    description?: string;
    imageUrl?: string;
    isActive?: boolean;
  },
) {
  return adminFetch<{
    success: boolean;
    message: string;
  }>(
    `/api/admin/medicines/categories/${categoryId}`,
    {
      method: 'PATCH',

      headers: {
        'Content-Type':
          'application/json',
      },

      body: JSON.stringify(
        data,
      ),
    },
  );
}

// ============================================================
// DEACTIVATE
// ============================================================

export async function deactivateMedicineCategory(
  categoryId: string,
) {
  return adminFetch<{
    success: boolean;
    message: string;
  }>(
    `/api/admin/medicines/categories/${categoryId}`,
    {
      method: 'DELETE',
    },
  );
}