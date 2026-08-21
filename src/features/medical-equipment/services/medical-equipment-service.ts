import { adminFetch } from "@/lib/api/admin-fetch";

import type {
  MedicalEquipment,
  MedicalEquipmentInput,
  MedicalEquipmentListResponse,
  MedicalEquipmentResponse,
  MedicalEquipmentActionResponse,
  GetMedicalEquipmentParams,
} from "../types/medical-equipment";

// ============================================================
// GET MEDICAL EQUIPMENT LIST
// ============================================================

export async function getMedicalEquipment(
  params: GetMedicalEquipmentParams = {},
): Promise<MedicalEquipmentListResponse> {
  const searchParams =
    new URLSearchParams();

  // ----------------------------------------------------------
  // SEARCH
  // ----------------------------------------------------------

  if (
    typeof params.search === "string" &&
    params.search.trim()
  ) {
    searchParams.set(
      "search",
      params.search.trim(),
    );
  }

  // ----------------------------------------------------------
  // CATEGORY
  // ----------------------------------------------------------

  if (
    typeof params.category === "string" &&
    params.category.trim()
  ) {
    searchParams.set(
      "category",
      params.category.trim(),
    );
  }

  // ----------------------------------------------------------
  // ACTIVE
  // ----------------------------------------------------------

  if (
    params.active !== undefined
  ) {
    searchParams.set(
      "active",
      String(params.active),
    );
  }

  // ----------------------------------------------------------
  // FEATURED
  // ----------------------------------------------------------

  if (
    params.featured !== undefined
  ) {
    searchParams.set(
      "featured",
      String(params.featured),
    );
  }

  // ----------------------------------------------------------
  // SPONSORED
  // ----------------------------------------------------------

  if (
    params.sponsored !== undefined
  ) {
    searchParams.set(
      "sponsored",
      String(params.sponsored),
    );
  }

  // ----------------------------------------------------------
  // PAGE
  // ----------------------------------------------------------

  if (
    params.page !== undefined
  ) {
    searchParams.set(
      "page",
      String(params.page),
    );
  }

  // ----------------------------------------------------------
  // PAGE SIZE
  // ----------------------------------------------------------

  if (
    params.pageSize !== undefined
  ) {
    searchParams.set(
      "pageSize",
      String(params.pageSize),
    );
  }

  // ----------------------------------------------------------
  // SORT BY
  // ----------------------------------------------------------

  if (params.sortBy) {
    searchParams.set(
      "sortBy",
      params.sortBy,
    );
  }

  // ----------------------------------------------------------
  // SORT ORDER
  // ----------------------------------------------------------

  if (params.sortOrder) {
    searchParams.set(
      "sortOrder",
      params.sortOrder,
    );
  }

  const query =
    searchParams.toString();

  const url = query
    ? `/api/admin/medical-equipment?${query}`
    : "/api/admin/medical-equipment";

  const response =
    await adminFetch<MedicalEquipmentListResponse>(
      url,
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        "Unable to load medical equipment.",
    );
  }

  return response;
}

// ============================================================
// GET SINGLE MEDICAL EQUIPMENT
// ============================================================

export async function getMedicalEquipmentById(
  equipmentId: string,
): Promise<MedicalEquipment> {
  if (!equipmentId?.trim()) {
    throw new Error(
      "Equipment ID is required.",
    );
  }

  const response =
    await adminFetch<MedicalEquipmentResponse>(
      `/api/admin/medical-equipment/${equipmentId}`,
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        "Unable to load medical equipment.",
    );
  }

  return response.data;
}

// ============================================================
// CREATE MEDICAL EQUIPMENT
// ============================================================

export async function createMedicalEquipment(
  data: MedicalEquipmentInput,
): Promise<MedicalEquipment> {
  const response =
    await adminFetch<MedicalEquipmentResponse>(
      "/api/admin/medical-equipment",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify(data),
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        "Unable to create medical equipment.",
    );
  }

  return response.data;
}

// ============================================================
// UPDATE MEDICAL EQUIPMENT
// ============================================================

export async function updateMedicalEquipment(
  equipmentId: string,
  data: Partial<MedicalEquipmentInput>,
): Promise<MedicalEquipment> {
  if (!equipmentId?.trim()) {
    throw new Error(
      "Equipment ID is required.",
    );
  }

  const response =
    await adminFetch<MedicalEquipmentResponse>(
      `/api/admin/medical-equipment/${equipmentId}`,
      {
        method: "PATCH",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify(data),
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        "Unable to update medical equipment.",
    );
  }

  return response.data;
}

// ============================================================
// ACTIVATE MEDICAL EQUIPMENT
// ============================================================

export async function activateMedicalEquipment(
  equipmentId: string,
): Promise<void> {
  if (!equipmentId?.trim()) {
    throw new Error(
      "Equipment ID is required.",
    );
  }

  const response =
    await adminFetch<MedicalEquipmentActionResponse>(
      `/api/admin/medical-equipment/${equipmentId}`,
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

  if (!response.success) {
    throw new Error(
      response.message ??
        "Unable to activate medical equipment.",
    );
  }
}

// ============================================================
// DEACTIVATE MEDICAL EQUIPMENT
// ============================================================

export async function deactivateMedicalEquipment(
  equipmentId: string,
): Promise<void> {
  if (!equipmentId?.trim()) {
    throw new Error(
      "Equipment ID is required.",
    );
  }

  const response =
    await adminFetch<MedicalEquipmentActionResponse>(
      `/api/admin/medical-equipment/${equipmentId}`,
      {
        method: "PATCH",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          isActive: false,
        }),
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        "Unable to deactivate medical equipment.",
    );
  }
}

// ============================================================
// DELETE MEDICAL EQUIPMENT
// ============================================================

export async function deleteMedicalEquipment(
  equipmentId: string,
): Promise<void> {
  if (!equipmentId?.trim()) {
    throw new Error(
      "Equipment ID is required.",
    );
  }

  const response =
    await adminFetch<MedicalEquipmentActionResponse>(
      `/api/admin/medical-equipment/${equipmentId}`,
      {
        method: "DELETE",
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        "Unable to delete medical equipment.",
    );
  }
}