import { adminFetch } from "@/lib/api/admin-fetch";

import type { NotificationTypeFormValues } from "../schemas/notification-type-schema";

import type {
  GetNotificationTypesParams,
  NotificationTypeItem,
  NotificationTypeListResponse,
} from "../types/notification-type";

// ============================================================
// GET ALL NOTIFICATION TYPES
// ============================================================

export async function getNotificationTypes(
  params?: GetNotificationTypesParams,
): Promise<NotificationTypeListResponse> {
  const searchParams = new URLSearchParams();

  if (params?.search?.trim()) {
    searchParams.set("search", params.search.trim());
  }

  if (params?.active !== undefined) {
    searchParams.set("active", String(params.active));
  }

  const query = searchParams.toString();
  const url = query
    ? `/api/admin/notification-types?${query}`
    : "/api/admin/notification-types";

  const response = await adminFetch<NotificationTypeListResponse>(url);

  if (!response?.success) {
    throw new Error(response?.message ?? "Unable to load notification types.");
  }

  return response;
}

// ============================================================
// GET ACTIVE NOTIFICATION TYPES
// ============================================================

export async function getActiveNotificationTypes(): Promise<
  NotificationTypeItem[]
> {
  const response = await getNotificationTypes({ active: true });
  return response.data ?? [];
}

// ============================================================
// GET SINGLE NOTIFICATION TYPE
// ============================================================

export async function getNotificationType(
  typeId: string,
): Promise<NotificationTypeItem> {
  const response = await adminFetch<{
    success: boolean;
    data: NotificationTypeItem;
    message?: string;
  }>(`/api/admin/notification-types/${typeId}`);

  if (!response?.success || !response.data) {
    throw new Error(response?.message ?? "Unable to load notification type.");
  }

  return response.data;
}

// ============================================================
// CREATE NOTIFICATION TYPE
// ============================================================

export async function createNotificationType(
  data: NotificationTypeFormValues,
): Promise<NotificationTypeItem> {
  const response = await adminFetch<{
    success: boolean;
    data: NotificationTypeItem;
    message?: string;
  }>("/api/admin/notification-types", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response?.success) {
    throw new Error(response?.message ?? "Unable to create notification type.");
  }

  return response.data;
}

// ============================================================
// UPDATE NOTIFICATION TYPE
// ============================================================

export async function updateNotificationType(
  typeId: string,
  data: Partial<NotificationTypeFormValues>,
): Promise<NotificationTypeItem> {
  const response = await adminFetch<{
    success: boolean;
    data: NotificationTypeItem;
    message?: string;
  }>(`/api/admin/notification-types/${typeId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(data),
  });

  if (!response?.success) {
    throw new Error(response?.message ?? "Unable to update notification type.");
  }

  return response.data;
}

// ============================================================
// DELETE NOTIFICATION TYPE
// ============================================================

export async function deleteNotificationType(typeId: string): Promise<void> {
  const response = await adminFetch<{
    success: boolean;
    message?: string;
  }>(`/api/admin/notification-types/${typeId}`, {
    method: "DELETE",
  });

  if (!response?.success) {
    throw new Error(response?.message ?? "Unable to delete notification type.");
  }
}
