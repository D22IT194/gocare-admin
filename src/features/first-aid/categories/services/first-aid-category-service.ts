import { adminFetch } from "@/lib/api/admin-fetch";

import type {
  FirstAidCategory,
  FirstAidCategoryListResponse,
} from "../types/first-aid-category";

// ============================================================
// API RESPONSE
// ============================================================

type FirstAidCategoryApiResponse = {
  success: boolean;
  data: FirstAidCategory[];
  total: number;
  page: number;
  pageSize: number;
  totalPages?: number;
};

// ============================================================
// PARAMS
// ============================================================

export type GetFirstAidCategoriesParams = {
  search?: string;
  active?: boolean;
  page?: number;
};

// ============================================================
// GET CATEGORIES
// ============================================================

export async function getFirstAidCategories(
  params?: GetFirstAidCategoriesParams,
): Promise<FirstAidCategoryListResponse> {
  const searchParams =
    new URLSearchParams();

  if (params?.search?.trim()) {
    searchParams.set(
      "search",
      params.search.trim(),
    );
  }

  if (params?.active !== undefined) {
    searchParams.set(
      "active",
      String(params.active),
    );
  }

  if (params?.page) {
    searchParams.set(
      "page",
      String(params.page),
    );
  }

  const query =
    searchParams.toString();

  const url = query
    ? `/api/admin/first-aid-categories?${query}`
    : "/api/admin/first-aid-categories";

  const response =
    await adminFetch<FirstAidCategoryApiResponse>(
      url,
    );

  if (!response.success) {
    throw new Error(
      "Unable to load first aid categories.",
    );
  }

  const total =
    Number(response.total) || 0;

  const page =
    Number(response.page) || 1;

  const pageSize =
    Number(response.pageSize) || 20;

  return {
    items: Array.isArray(
      response.data,
    )
      ? response.data
      : [],

    total,

    page,

    pageSize,

    totalPages:
      Number(
        response.totalPages,
      ) ||
      Math.ceil(
        total / pageSize,
      ),
  };
}

// ============================================================
// GET SINGLE CATEGORY
// ============================================================

export async function getFirstAidCategory(
  categoryId: string,
): Promise<FirstAidCategory> {
  const response =
    await adminFetch<{
      success: boolean;
      data: FirstAidCategory;
    }>(
      `/api/admin/first-aid-categories/${categoryId}`,
    );

  if (!response.success) {
    throw new Error(
      "Unable to load first aid category.",
    );
  }

  return response.data;
}

// ============================================================
// CREATE
// ============================================================

export async function createFirstAidCategory(
  data: {
    name: string;
    slug: string;
    description?: string;
    icon?: string;
    imageUrl?: string;
    isActive?: boolean;
  },
) {
  return adminFetch<{
    success: boolean;
    data: {
      id: string;
    };
    message?: string;
  }>(
    "/api/admin/first-aid-categories",
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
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

export async function updateFirstAidCategory(
  categoryId: string,
  data: {
    name?: string;
    slug?: string;
    description?: string;
    icon?: string;
    imageUrl?: string;
    isActive?: boolean;
  },
) {
  return adminFetch<{
    success: boolean;
    message: string;
  }>(
    `/api/admin/first-aid-categories/${categoryId}`,
    {
      method: "PATCH",

      headers: {
        "Content-Type":
          "application/json",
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

export async function deactivateFirstAidCategory(
  categoryId: string,
) {
  return adminFetch<{
    success: boolean;
    message: string;
  }>(`/api/admin/first-aid-categories/${categoryId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      isActive: false,
    }),
  });
}

export async function deleteFirstAidCategory(categoryId: string) {
  if (!categoryId?.trim()) {
    throw new Error("Category ID is required.");
  }

  const response = await adminFetch<{
    success: boolean;
    message?: string;
  }>(`/api/admin/first-aid-categories/${categoryId}`, {
    method: "DELETE",
  });

  if (!response.success) {
    throw new Error(response.message ?? "Unable to delete category.");
  }
}

// ============================================================
// ACTIVATE
// ============================================================

export async function activateFirstAidCategory(
  categoryId: string,
) {
  return adminFetch<{
    success: boolean;
    message: string;
  }>(
    `/api/admin/first-aid-categories/${categoryId}`,
    {
      method: "PATCH",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify({
        isActive: true,
      }),
    },
  );
}