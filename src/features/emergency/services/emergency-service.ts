import { adminFetch } from "@/lib/api/admin-fetch";

import type {
  EmergencyContact,
  EmergencyContactListResponse,
  GetEmergencyContactsParams,
} from "../types/emergency";

import type {
  EmergencyContactFormValues,
} from "../schemas/emergency-schema";

// ============================================================
// API RESPONSE
// ============================================================

type EmergencyListApiResponse = {
  success: boolean;

  data: EmergencyContact[];

  total: number;

  page: number;

  pageSize: number;

  totalPages: number;
};

// ============================================================
// GET EMERGENCY LIST
// ============================================================

export async function getEmergencyList(
  params?: GetEmergencyContactsParams,
): Promise<EmergencyContactListResponse> {
  const searchParams =
    new URLSearchParams();

  // ==========================================================
  // SEARCH
  // ==========================================================

  if (
    params?.search?.trim()
  ) {
    searchParams.set(
      "search",
      params.search.trim(),
    );
  }

  // ==========================================================
  // CATEGORY
  // ==========================================================

  if (
    params?.categoryId
  ) {
    searchParams.set(
      "categoryId",
      params.categoryId,
    );
  }

  // ==========================================================
  // ACTIVE
  // ==========================================================

  if (
    params?.active !==
    undefined
  ) {
    searchParams.set(
      "active",
      String(params.active),
    );
  }

  // ==========================================================
  // FEATURED
  // ==========================================================

  if (
    params?.featured !==
    undefined
  ) {
    searchParams.set(
      "featured",
      String(params.featured),
    );
  }

  // ==========================================================
  // AVAILABLE 24x7
  // ==========================================================

  if (
    params?.available24x7 !==
    undefined
  ) {
    searchParams.set(
      "available24x7",
      String(
        params.available24x7,
      ),
    );
  }

  // ==========================================================
  // PAGE
  // ==========================================================

  if (
    params?.page
  ) {
    searchParams.set(
      "page",
      String(params.page),
    );
  }

  // ==========================================================
  // URL
  // ==========================================================

  const query =
    searchParams.toString();

  const url = query
    ? `/api/admin/emergency?${query}`
    : "/api/admin/emergency";

  // ==========================================================
  // REQUEST
  // ==========================================================

  const response =
    await adminFetch<EmergencyListApiResponse>(
      url,
    );

  if (!response.success) {
    throw new Error(
      "Unable to load emergency contacts.",
    );
  }

  // ==========================================================
  // PAGINATION
  // ==========================================================

  const total =
    Number(
      response.total,
    ) || 0;

  const page =
    Number(
      response.page,
    ) || 1;

  const pageSize =
    Number(
      response.pageSize,
    ) || 20;

  const totalPages =
    Number(
      response.totalPages,
    ) ||
    Math.ceil(
      total / pageSize,
    );

  // ==========================================================
  // RETURN
  // ==========================================================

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

    totalPages,
  };
}

// ============================================================
// GET SINGLE EMERGENCY
// ============================================================

export async function getEmergency(
  emergencyId: string,
): Promise<EmergencyContact> {
  if (!emergencyId) {
    throw new Error(
      "Emergency contact ID is required.",
    );
  }

  const response =
    await adminFetch<{
      success: boolean;

      data: EmergencyContact;
    }>(
      `/api/admin/emergency/${emergencyId}`,
    );

  if (!response.success) {
    throw new Error(
      "Unable to load emergency contact.",
    );
  }

  if (!response.data) {
    throw new Error(
      "Emergency contact was not found.",
    );
  }

  return response.data;
}

// ============================================================
// GET SINGLE EMERGENCY CONTACT
//
// Compatibility alias.
//
// Some pages/components use:
// getEmergencyContact()
//
// Internally we keep:
// getEmergency()
//
// Both names now work.
// ============================================================

export async function getEmergencyContact(
  emergencyId: string,
): Promise<EmergencyContact> {
  return getEmergency(
    emergencyId,
  );
}

// ============================================================
// CREATE EMERGENCY
// ============================================================

export async function createEmergency(
  data: EmergencyContactFormValues,
) {
  return adminFetch<{
    success: boolean;

    data: {
      id: string;
    };

    message?: string;
  }>(
    "/api/admin/emergency",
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
// CREATE EMERGENCY CONTACT
//
// Compatibility alias.
// ============================================================

export async function createEmergencyContact(
  data: EmergencyContactFormValues,
) {
  return createEmergency(
    data,
  );
}

// ============================================================
// UPDATE EMERGENCY
// ============================================================

export async function updateEmergency(
  emergencyId: string,
  data: Partial<EmergencyContactFormValues>,
) {
  if (!emergencyId) {
    throw new Error(
      "Emergency contact ID is required.",
    );
  }

  return adminFetch<{
    success: boolean;

    message?: string;
  }>(
    `/api/admin/emergency/${emergencyId}`,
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
// UPDATE EMERGENCY CONTACT
//
// Compatibility alias.
// ============================================================

export async function updateEmergencyContact(
  emergencyId: string,
  data: Partial<EmergencyContactFormValues>,
) {
  return updateEmergency(
    emergencyId,
    data,
  );
}

// ============================================================
// DEACTIVATE EMERGENCY
// ============================================================

export async function deactivateEmergency(
  emergencyId: string,
) {
  if (!emergencyId) {
    throw new Error("Emergency contact ID is required.");
  }

  return adminFetch<{
    success: boolean;
    message?: string;
  }>(`/api/admin/emergency/${emergencyId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      isActive: false,
    }),
  });
}

export async function deleteEmergency(emergencyId: string) {
  if (!emergencyId?.trim()) {
    throw new Error("Emergency contact ID is required.");
  }

  const response = await adminFetch<{
    success: boolean;
    message?: string;
  }>(`/api/admin/emergency/${emergencyId}`, {
    method: "DELETE",
  });

  if (!response.success) {
    throw new Error(
      response.message ?? "Unable to delete emergency contact.",
    );
  }
}

// ============================================================
// DEACTIVATE EMERGENCY CONTACT
//
// Compatibility alias.
// ============================================================

export async function deactivateEmergencyContact(
  emergencyId: string,
) {
  return deactivateEmergency(
    emergencyId,
  );
}

// ============================================================
// ACTIVATE EMERGENCY
// ============================================================

export async function activateEmergency(
  emergencyId: string,
) {
  if (!emergencyId) {
    throw new Error(
      "Emergency contact ID is required.",
    );
  }

  return adminFetch<{
    success: boolean;

    message?: string;
  }>(
    `/api/admin/emergency/${emergencyId}`,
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

// ============================================================
// ACTIVATE EMERGENCY CONTACT
//
// Compatibility alias.
// ============================================================

export async function activateEmergencyContact(
  emergencyId: string,
) {
  return activateEmergency(
    emergencyId,
  );
}

