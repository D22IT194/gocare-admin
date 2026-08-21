import { adminFetch } from "@/lib/api/admin-fetch";

import type {
  FirstAid,
  FirstAidListResponse,
  GetFirstAidParams,
} from "../types/first-aid";

import type {
  FirstAidFormValues,
} from "../schemas/first-aid-schema";

// ============================================================
// API RESPONSE
// ============================================================

type FirstAidListApiResponse = {
  success: boolean;

  data: FirstAid[];

  total: number;

  page: number;

  pageSize: number;

  totalPages: number;
};

// ============================================================
// GET FIRST AID LIST
// ============================================================

export async function getFirstAidList(
  params?: GetFirstAidParams,
): Promise<FirstAidListResponse> {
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
    params?.categoryId
  ) {
    searchParams.set(
      "categoryId",
      params.categoryId,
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

  if (
    params?.featured === true
  ) {
    searchParams.set(
      "featured",
      "true",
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
    ? `/api/admin/first-aid?${query}`
    : "/api/admin/first-aid";

  const response =
    await adminFetch<FirstAidListApiResponse>(
      url,
    );

  if (!response.success) {
    throw new Error(
      "Unable to load first aid.",
    );
  }

  const total =
    Number(response.total) || 0;

  const page =
    Number(response.page) || 1;

  const pageSize =
    Number(response.pageSize) || 20;

  const totalPages =
    Number(response.totalPages) ||
    Math.ceil(
      total / pageSize,
    );

  return {
    items: Array.isArray(
      response.data,
    )
      ? response.data
      : [],

    total,

    page,

    pageSize,

    totalPages,
  };
}

// ============================================================
// GET SINGLE FIRST AID
// ============================================================

export async function getFirstAid(
  firstAidId: string,
): Promise<FirstAid> {
  const response =
    await adminFetch<{
      success: boolean;
      data: FirstAid;
    }>(
      `/api/admin/first-aid/${firstAidId}`,
    );

  if (!response.success) {
    throw new Error(
      "Unable to load first aid.",
    );
  }

  return response.data;
}

// ============================================================
// CREATE FIRST AID
// ============================================================

export async function createFirstAid(
  data: FirstAidFormValues,
) {
  return adminFetch<{
    success: boolean;

    data: {
      id: string;
    };
  }>(
    "/api/admin/first-aid",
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
// UPDATE FIRST AID
// ============================================================

export async function updateFirstAid(
  firstAidId: string,
  data: Partial<FirstAidFormValues>,
) {
  return adminFetch<{
    success: boolean;

    message: string;
  }>(
    `/api/admin/first-aid/${firstAidId}`,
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

export async function deactivateFirstAid(firstAidId: string) {
  return adminFetch<{
    success: boolean;
    message: string;
  }>(`/api/admin/first-aid/${firstAidId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      isActive: false,
    }),
  });
}

export async function deleteFirstAid(firstAidId: string) {
  if (!firstAidId?.trim()) {
    throw new Error("First aid ID is required.");
  }

  const response = await adminFetch<{
    success: boolean;
    message?: string;
  }>(`/api/admin/first-aid/${firstAidId}`, {
    method: "DELETE",
  });

  if (!response.success) {
    throw new Error(response.message ?? "Unable to delete first aid.");
  }
}

// ============================================================
// ACTIVATE
// ============================================================

export async function activateFirstAid(
  firstAidId: string,
) {
  return adminFetch<{
    success: boolean;

    message: string;
  }>(
    `/api/admin/first-aid/${firstAidId}`,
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