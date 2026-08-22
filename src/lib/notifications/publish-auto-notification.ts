import { adminDb } from "@/lib/firebase/admin";
import { getNotificationTypeLabel } from "@/features/notifications/types/notification";

export type AutoNotificationPayload = {
  title: string;
  message: string;
  type: string;
  typeName?: string;
  typeIcon?: string;
  typeColor?: string;
  targetId?: string;
  imageUrl?: string | null;
  videoUrl?: string | null;
  attachment?: {
    type: string;
    id?: string | null;
    title?: string | null;
    subtitle?: string | null;
    imageUrl?: string | null;
    url?: string | null;
    actionText?: string | null;
  } | null;
  audience?: "all" | "android" | "ios";
  isActive?: boolean;
};

// ============================================================
// PUBLISH AUTO NOTIFICATION TO APP USERS
// ============================================================

export async function publishAutoNotification(
  payload: AutoNotificationPayload,
): Promise<string | null> {
  try {
    const now = new Date();
    const typeLabel =
      payload.typeName || getNotificationTypeLabel(payload.type);

    const docRef = await adminDb.collection("notifications").add({
      title: payload.title,
      message: payload.message,
      type: payload.type,
      typeName: typeLabel,
      typeIcon: payload.typeIcon || payload.type,
      typeColor: payload.typeColor || null,
      targetId: payload.targetId || payload.attachment?.id || null,
      imageUrl: payload.imageUrl || payload.attachment?.imageUrl || null,
      videoUrl: payload.videoUrl || null,
      attachment: payload.attachment || null,
      affiliateProduct: null,
      audience: payload.audience || "all",
      isActive: payload.isActive !== false,
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    });

    return docRef.id;
  } catch (error) {
    console.warn("Auto notification publish skipped:", error);
    return null;
  }
}
