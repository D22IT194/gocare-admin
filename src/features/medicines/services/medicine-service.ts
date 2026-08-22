import { adminFetch } from "@/lib/api/admin-fetch";

import type {
  Medicine,
  MedicineListResponse,
} from "../types/medicine";

import type {
  MedicineFormValues,
} from "../schemas/medicine-schema";

/* ============================================================
 * API RESPONSE TYPES
 * ============================================================ */

type GetMedicinesApiResponse = {
  success: boolean;
  data: Medicine[];
  total: number;
  page: number;
  pageSize: number;
};

type GetMedicinesParams = {
  search?: string;
  categoryId?: string;
  active?: boolean | string;
  featured?: boolean;
  page?: number;
};

/* ============================================================
 * GET MEDICINES
 * ============================================================ */

export async function getMedicines(
  params?: GetMedicinesParams,
): Promise<MedicineListResponse> {
  const searchParams = new URLSearchParams();

  if (params?.search?.trim()) {
    searchParams.set(
      "search",
      params.search.trim(),
    );
  }

  if (params?.categoryId) {
    searchParams.set(
      "categoryId",
      params.categoryId,
    );
  }

  if (params?.active !== undefined && params?.active !== "") {
    searchParams.set(
      "active",
      String(params.active),
    );
  }

  if (params?.featured === true) {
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
    ? `/api/admin/medicines?${query}`
    : "/api/admin/medicines";

  const response =
    await adminFetch<GetMedicinesApiResponse>(
      url,
    );

  if (!response.success) {
    throw new Error(
      "Unable to load medicines.",
    );
  }

  const total =
    Number(response.total) || 0;

  const page =
    Number(response.page) || 1;

  const pageSize =
    Number(response.pageSize) || 20;

  const totalPages =
    Math.ceil(
      total / pageSize,
    );

  return {
    items: Array.isArray(response.data)
      ? response.data
      : [],

    total,

    page,

    pageSize,

    totalPages,
  };
}

/* ============================================================
 * GET SINGLE MEDICINE
 * ============================================================ */

export async function getMedicine(
  medicineId: string,
): Promise<Medicine> {
  const response =
    await adminFetch<{
      success: boolean;
      data: Medicine;
    }>(
      `/api/admin/medicines/${medicineId}`,
    );

  if (!response.success) {
    throw new Error(
      "Unable to load medicine.",
    );
  }

  return response.data;
}

/* ============================================================
 * CREATE MEDICINE
 * ============================================================ */

export async function createMedicine(
  data: MedicineFormValues,
) {
  return adminFetch<{
    success: boolean;
    data: {
      id: string;
    };
  }>(
    "/api/admin/medicines",
    {
      method: "POST",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify(data),
    },
  );
}

/* ============================================================
 * UPDATE MEDICINE
 * ============================================================ */

export async function updateMedicine(
  medicineId: string,
  data: Partial<MedicineFormValues>,
) {
  return adminFetch<{
    success: boolean;
    message: string;
  }>(
    `/api/admin/medicines/${medicineId}`,
    {
      method: "PATCH",

      headers: {
        "Content-Type":
          "application/json",
      },

      body: JSON.stringify(data),
    },
  );
}

/* ============================================================
 * DEACTIVATE MEDICINE
 * ============================================================ */

export async function deactivateMedicine(
  medicineId: string,
) {
  return adminFetch<{
    success: boolean;
    message: string;
  }>(`/api/admin/medicines/${medicineId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      isActive: false,
    }),
  });
}

export async function deleteMedicine(medicineId: string) {
  if (!medicineId?.trim()) {
    throw new Error("Medicine ID is required.");
  }

  const response = await adminFetch<{
    success: boolean;
    message?: string;
  }>(`/api/admin/medicines/${medicineId}`, {
    method: "DELETE",
  });

  if (!response.success) {
    throw new Error(response.message ?? "Unable to delete medicine.");
  }
}

/* ============================================================
 * ACTIVATE MEDICINE
 * ============================================================ */

export async function activateMedicine(
  medicineId: string,
) {
  return adminFetch<{
    success: boolean;
    message: string;
  }>(
    `/api/admin/medicines/${medicineId}`,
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