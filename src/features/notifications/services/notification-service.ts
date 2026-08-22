import { adminFetch } from "@/lib/api/admin-fetch";

import type {
  AdminNotification,
  NotificationListResponse,
} from "../types/notification";

import type { NotificationFormValues } from "../schemas/notification-schema";

// ============================================================
// GET NOTIFICATIONS
// ============================================================

export async function getNotifications(params?: {
  search?: string;
  type?: string;
  audience?: string;
  status?: string;
}): Promise<NotificationListResponse> {
  const searchParams = new URLSearchParams();

  if (params?.search) {
    searchParams.set("search", params.search);
  }

  if (params?.type) {
    searchParams.set("type", params.type);
  }

  if (params?.audience) {
    searchParams.set("audience", params.audience);
  }

  if (params?.status) {
    searchParams.set("status", params.status);
  }

  const query = searchParams.toString();

  const url = query
    ? `/api/admin/notifications?${query}`
    : "/api/admin/notifications";

  return adminFetch<NotificationListResponse>(url);
}

// ============================================================
// GET SINGLE NOTIFICATION
// ============================================================

export async function getNotification(
  notificationId: string,
): Promise<AdminNotification> {
  const response = await adminFetch<{
    success: boolean;
    data: AdminNotification;
    message?: string;
  }>(`/api/admin/notifications/${notificationId}`);

  if (!response?.success || !response.data) {
    throw new Error(response?.message ?? "Unable to load notification.");
  }

  return response.data;
}

// ============================================================
// CREATE NOTIFICATION
// ============================================================

export async function createNotification(
  values: NotificationFormValues,
): Promise<AdminNotification> {
  const response = await adminFetch<{
    success: boolean;
    data: AdminNotification;
    message?: string;
  }>("/api/admin/notifications", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...values,
      targetId: values.targetId || "",
    }),
  });

  return response.data;
}

// ============================================================
// UPDATE NOTIFICATION
// ============================================================

export async function updateNotification(
  notificationId: string,
  values: Partial<NotificationFormValues>,
): Promise<AdminNotification> {
  const response = await adminFetch<{
    success: boolean;
    data: AdminNotification;
    message?: string;
  }>(`/api/admin/notifications/${notificationId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(values),
  });

  if (!response?.success) {
    throw new Error(
      (response as { message?: string })?.message ??
        "Unable to update notification.",
    );
  }

  return response.data;
}

// ============================================================
// DELETE NOTIFICATION
// ============================================================

export async function deleteNotification(
  notificationId: string,
): Promise<void> {
  await adminFetch(`/api/admin/notifications/${notificationId}`, {
    method: "DELETE",
  });
}
