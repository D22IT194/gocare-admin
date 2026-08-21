import { adminFetch } from "@/lib/api/admin-fetch";

import type {
  EmergencyCategory,
  EmergencyCategoryListResponse,
} from "../types/emergency-category";

import type {
  EmergencyCategoryFormValues,
} from "../schemas/emergency-category-schema";

// ============================================================
// API RESPONSE
// ============================================================

type EmergencyCategoryApiResponse = {
  success: boolean;

  data: EmergencyCategory[];

  total: number;

  page: number;

  pageSize: number;

  totalPages?: number;
};

// ============================================================
// PARAMS
// ============================================================

export type GetEmergencyCategoriesParams = {
  search?: string;

  active?: boolean;

  page?: number;
};

// ============================================================
// GET LIST
// ============================================================

export async function getEmergencyCategories(
  params?: GetEmergencyCategoriesParams,
): Promise<EmergencyCategoryListResponse> {
  const searchParams =
    new URLSearchParams();

  if (
    params?.search?.trim()
  ) {
    searchParams.set(
      "search",
      params.search.trim(),
    );
  }

  if (
    params?.active !==
    undefined
  ) {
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
    ? `/api/admin/emergency-categories?${query}`
    : "/api/admin/emergency-categories";

  const response =
    await adminFetch<EmergencyCategoryApiResponse>(
      url,
    );

  if (!response.success) {
    throw new Error(
      "Unable to load emergency categories.",
    );
  }

  const total =
    Number(response.total) || 0;

  const page =
    Number(response.page) || 1;

  const pageSize =
    Number(response.pageSize) || 20;

  return {
    items:
      Array.isArray(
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
// GET SINGLE
// ============================================================

export async function getEmergencyCategory(
  categoryId: string,
): Promise<EmergencyCategory> {
  const response =
    await adminFetch<{
      success: boolean;

      data: EmergencyCategory;
    }>(
      `/api/admin/emergency-categories/${categoryId}`,
    );

  if (!response.success) {
    throw new Error(
      "Unable to load emergency category.",
    );
  }

  return response.data;
}

// ============================================================
// CREATE
// ============================================================

export async function createEmergencyCategory(
  data: EmergencyCategoryFormValues,
) {
  return adminFetch<{
    success: boolean;

    data: {
      id: string;
    };

    message?: string;
  }>(
    "/api/admin/emergency-categories",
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

export async function updateEmergencyCategory(
  categoryId: string,
  data: Partial<EmergencyCategoryFormValues>,
) {
  return adminFetch<{
    success: boolean;

    message: string;
  }>(
    `/api/admin/emergency-categories/${categoryId}`,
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

export async function deactivateEmergencyCategory(
  categoryId: string,
) {
  return adminFetch<{
    success: boolean;
    message: string;
  }>(
    `/api/admin/emergency-categories/${categoryId}`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        isActive: false,
      }),
    },
  );
}

export async function deleteEmergencyCategory(categoryId: string) {
  if (!categoryId?.trim()) {
    throw new Error("Category ID is required.");
  }

  const response = await adminFetch<{
    success: boolean;
    message?: string;
  }>(`/api/admin/emergency-categories/${categoryId}`, {
    method: "DELETE",
  });

  if (!response.success) {
    throw new Error(
      response.message ?? "Unable to delete emergency category.",
    );
  }
}

// ============================================================
// ACTIVATE
// ============================================================

export async function activateEmergencyCategory(
  categoryId: string,
) {
  return adminFetch<{
    success: boolean;

    message: string;
  }>(
    `/api/admin/emergency-categories/${categoryId}`,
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