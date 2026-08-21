import {
  adminFetch,
} from '@/lib/api/admin-fetch';

import type {
  EquipmentCategory,
  EquipmentCategoryActionResponse,
  EquipmentCategoryInput,
  EquipmentCategoryListResponse,
  GetEquipmentCategoriesParams,
} from '../types/equipment-category';

// ============================================================
// API RESPONSE
// ============================================================

type EquipmentCategoryApiResponse = {
  success: boolean;

  data: EquipmentCategory[];

  total: number;

  page: number;

  pageSize: number;

  totalPages?: number;

  message?: string;
};

// ============================================================
// GET CATEGORIES
// ============================================================

export async function getEquipmentCategories(
  params?: GetEquipmentCategoriesParams,
): Promise<EquipmentCategoryListResponse> {
  const searchParams =
    new URLSearchParams();

  // ----------------------------------------------------------
  // SEARCH
  // ----------------------------------------------------------

  if (
    params?.search?.trim()
  ) {
    searchParams.set(
      'search',
      params.search.trim(),
    );
  }

  // ----------------------------------------------------------
  // ACTIVE
  // ----------------------------------------------------------

  if (
    params?.active !==
    undefined
  ) {
    searchParams.set(
      'active',
      String(params.active),
    );
  }

  // ----------------------------------------------------------
  // PAGE
  // ----------------------------------------------------------

  if (params?.page) {
    searchParams.set(
      'page',
      String(params.page),
    );
  }

  // ----------------------------------------------------------
  // PAGE SIZE
  // ----------------------------------------------------------

  if (params?.pageSize) {
    searchParams.set(
      'pageSize',
      String(params.pageSize),
    );
  }

  // ----------------------------------------------------------
  // SORT
  // ----------------------------------------------------------

  if (params?.sortBy) {
    searchParams.set(
      'sortBy',
      params.sortBy,
    );
  }

  if (params?.sortOrder) {
    searchParams.set(
      'sortOrder',
      params.sortOrder,
    );
  }

  // ----------------------------------------------------------
  // URL
  // ----------------------------------------------------------

  const query =
    searchParams.toString();

  const url = query
    ? `/api/admin/medical-equipment/categories?${query}`
    : '/api/admin/medical-equipment/categories';

  // ----------------------------------------------------------
  // REQUEST
  // ----------------------------------------------------------

  const response =
    await adminFetch<EquipmentCategoryApiResponse>(
      url,
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to load medical equipment categories.',
    );
  }

  // ----------------------------------------------------------
  // NORMALIZE
  // ----------------------------------------------------------

  const total =
    Number(response.total) ||
    0;

  const page =
    Number(response.page) ||
    1;

  const pageSize =
    Number(response.pageSize) ||
    20;

  const totalPages =
    Number(
      response.totalPages,
    ) ||
    Math.max(
      1,
      Math.ceil(
        total / pageSize,
      ),
    );

  return {
    success: true,

    data:
      Array.isArray(
        response.data,
      )
        ? response.data
        : [],

    pagination: {
      page,

      pageSize,

      total,

      totalPages,
    },

    message:
      response.message,
  };
}

// ============================================================
// GET ACTIVE CATEGORIES
// ============================================================

export async function getActiveEquipmentCategories(): Promise<
  EquipmentCategory[]
> {
  const response =
    await getEquipmentCategories({
      active: true,

      page: 1,

      pageSize: 100,
    });

  return response.data;
}

// ============================================================
// GET SINGLE CATEGORY
// ============================================================

export async function getEquipmentCategory(
  categoryId: string,
): Promise<EquipmentCategory> {
  const response =
    await adminFetch<{
      success: boolean;

      data: EquipmentCategory;

      message?: string;
    }>(
      `/api/admin/medical-equipment/categories/${categoryId}`,
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to load medical equipment category.',
    );
  }

  return response.data;
}

// ============================================================
// CREATE CATEGORY
// ============================================================

export async function createEquipmentCategory(
  data: EquipmentCategoryInput,
): Promise<EquipmentCategory> {
  const response =
    await adminFetch<{
      success: boolean;

      data: EquipmentCategory;

      message?: string;
    }>(
      '/api/admin/medical-equipment/categories',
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

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to create medical equipment category.',
    );
  }

  return response.data;
}

// ============================================================
// UPDATE CATEGORY
// ============================================================

export async function updateEquipmentCategory(
  categoryId: string,
  data: Partial<EquipmentCategoryInput>,
): Promise<EquipmentCategory> {
  const response =
    await adminFetch<{
      success: boolean;

      data: EquipmentCategory;

      message?: string;
    }>(
      `/api/admin/medical-equipment/categories/${categoryId}`,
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

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to update medical equipment category.',
    );
  }

  return response.data;
}

// ============================================================
// DEACTIVATE CATEGORY
// ============================================================

export async function deactivateEquipmentCategory(
  categoryId: string,
): Promise<void> {
  await updateEquipmentCategory(categoryId, {
    isActive: false,
  });
}

export async function deleteEquipmentCategory(
  categoryId: string,
): Promise<void> {
  const response =
    await adminFetch<EquipmentCategoryActionResponse>(
      `/api/admin/medical-equipment/categories/${categoryId}`,
      {
        method: 'DELETE',
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to delete medical equipment category.',
    );
  }
}

// ============================================================
// ACTIVATE CATEGORY
// ============================================================

export async function activateEquipmentCategory(
  categoryId: string,
): Promise<void> {
  const response =
    await adminFetch<EquipmentCategoryActionResponse>(
      `/api/admin/medical-equipment/categories/${categoryId}`,
      {
        method: 'PATCH',

        headers: {
          'Content-Type':
            'application/json',
        },

        body: JSON.stringify({
          isActive: true,
        }),
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to activate medical equipment category.',
    );
  }
}