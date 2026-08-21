import {
  adminFetch,
} from "@/lib/api/admin-fetch";

import type {
  MedicineCategory,
} from "../models/medicine-category";

export type MedicineCategoryPayload = {
  name: string;
  description?: string;
  imageUrl?: string;
  iconName?: string;
  isActive: boolean;
  sortOrder: number;
};

type CategoriesResponse = {
  success: boolean;
  message?: string;
  data: MedicineCategory[];
};

type CategoryResponse = {
  success: boolean;
  message?: string;
  data: MedicineCategory;
};

// ============================================================
// GET ALL CATEGORIES
// ============================================================
export async function getMedicineCategories(): Promise<
  MedicineCategory[]
> {
  const response =
    await adminFetch<CategoriesResponse>(
      "/api/admin/medicines/categories",
    );

  return response.data ?? [];
}
// ============================================================
// GET SINGLE CATEGORY
// ============================================================

export async function getMedicineCategory(
  categoryId: string,
) {
  const response =
    await adminFetch<CategoryResponse>(
      `/api/admin/medicines/categories/${categoryId}`,
    );

  return response.data;
}

// ============================================================
// CREATE CATEGORY
// ============================================================

export async function createMedicineCategory(
  payload: MedicineCategoryPayload,
) {
  const response =
    await adminFetch<CategoryResponse>(
      "/api/admin/medicines/categories",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify(
          payload,
        ),
      },
    );

  return response.data;
}

// ============================================================
// UPDATE CATEGORY
// ============================================================

export async function updateMedicineCategory(
  categoryId: string,
  payload: Partial<MedicineCategoryPayload>,
) {
  const response =
    await adminFetch<CategoryResponse>(
      `/api/admin/medicines/categories/${categoryId}`,
      {
        method: "PATCH",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify(
          payload,
        ),
      },
    );

  return response.data;
}

// ============================================================
// ACTIVATE / DEACTIVATE
// ============================================================

export async function updateMedicineCategoryStatus(
  categoryId: string,
  isActive: boolean,
) {
  return updateMedicineCategory(categoryId, {
    isActive,
  });
}

export async function deleteMedicineCategory(categoryId: string) {
  if (!categoryId?.trim()) {
    throw new Error("Category ID is required.");
  }

  const response = await adminFetch<{
    success: boolean;
    message?: string;
  }>(`/api/admin/medicines/categories/${categoryId}`, {
    method: "DELETE",
  });

  if (!response.success) {
    throw new Error(response.message ?? "Unable to delete category.");
  }
}