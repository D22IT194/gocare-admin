import { NextRequest, NextResponse } from "next/server";

import { requireSuperAdmin } from "@/lib/api/admin-auth";
import { adminDb } from "@/lib/firebase/admin";
import { serializeFirestoreData } from "@/lib/firebase/serialize-firestore";
import { notificationSchema } from "@/features/notifications/schemas/notification-schema";

// ============================================================
// CONSTANTS
// ============================================================

const COLLECTION_NAME = "notifications";

// ============================================================
// GET NOTIFICATIONS
// ============================================================

export async function GET(request: NextRequest) {
  try {
    // ----------------------------------------------------------
    // SECURITY
    // ----------------------------------------------------------

    await requireSuperAdmin(request);

    // ----------------------------------------------------------
    // QUERY PARAMETERS
    // ----------------------------------------------------------

    const { searchParams } = new URL(request.url);

    const search = searchParams.get("search")?.trim().toLowerCase() ?? "";

    const type = searchParams.get("type")?.trim() ?? "";

    const audience = searchParams.get("audience")?.trim() ?? "";

    const status = searchParams.get("status")?.trim() ?? "";

    // ----------------------------------------------------------
    // GET NOTIFICATIONS
    // ----------------------------------------------------------

    type NotificationRecord = Record<string, unknown> & {
      id: string;
      title?: string;
      message?: string;
      type?: string;
      audience?: string;
      isActive?: boolean;
      publishedAt?: string;
      createdAt?: string;
    };

    const snapshot = await adminDb.collection(COLLECTION_NAME).get();

    let notifications: NotificationRecord[] = snapshot.docs.map((doc) => {
      const data = (serializeFirestoreData(doc.data()) ?? {}) as Record<string, unknown>;
      return {
        ...data,
        id: doc.id,
      };
    });

    // ----------------------------------------------------------
    // SEARCH
    // ----------------------------------------------------------

    if (search) {
      notifications = notifications.filter((item) => {
        const title = String(item.title ?? "").toLowerCase();

        const message = String(item.message ?? "").toLowerCase();

        return title.includes(search) || message.includes(search);
      });
    }

    // ----------------------------------------------------------
    // TYPE FILTER
    // ----------------------------------------------------------

    if (type) {
      notifications = notifications.filter(
        (item) => String(item.type ?? "") === type,
      );
    }

    // ----------------------------------------------------------
    // AUDIENCE FILTER
    // ----------------------------------------------------------

    if (audience) {
      notifications = notifications.filter(
        (item) => String(item.audience ?? "all") === audience,
      );
    }

    // ----------------------------------------------------------
    // STATUS FILTER (PUBLISHED, SCHEDULED, DRAFT, ACTIVE)
    // ----------------------------------------------------------

    if (status === "published") {
      notifications = notifications.filter((item) => {
        if (item.isActive === false) return false;
        const pub = item.publishedAt || item.createdAt;
        if (!pub) return true;
        return new Date(String(pub)).getTime() <= Date.now();
      });
    } else if (status === "scheduled") {
      notifications = notifications.filter((item) => {
        if (item.isActive === false) return false;
        const pub = item.publishedAt || item.createdAt;
        if (!pub) return false;
        return new Date(String(pub)).getTime() > Date.now();
      });
    } else if (status === "draft" || status === "inactive") {
      notifications = notifications.filter((item) => item.isActive === false);
    } else if (status === "active") {
      notifications = notifications.filter((item) => item.isActive !== false);
    }

    // ----------------------------------------------------------
    // SORT (NEWEST FIRST)
    // ----------------------------------------------------------

    notifications.sort((a, b) => {
      const dateA = String(a.createdAt ?? "");

      const dateB = String(b.createdAt ?? "");

      return dateB.localeCompare(dateA);
    });

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json({
      success: true,
      data: notifications,
      total: notifications.length,
    });
  } catch (error) {
    console.error("Admin notifications GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load notifications.",
      },
      {
        status:
          error instanceof Error && error.message.includes("access denied")
            ? 403
            : 500,
      },
    );
  }
}

// ============================================================
// CREATE NOTIFICATION
// ============================================================

export async function POST(request: NextRequest) {
  try {
    // ----------------------------------------------------------
    // SECURITY
    // ----------------------------------------------------------

    await requireSuperAdmin(request);

    // ----------------------------------------------------------
    // REQUEST BODY
    // ----------------------------------------------------------

    const body = await request.json();

    // ----------------------------------------------------------
    // VALIDATE
    // ----------------------------------------------------------

    const result = notificationSchema.safeParse(body);

    if (!result.success) {
      const firstError =
        result.error.issues[0]?.message ?? "Invalid notification data.";

      return NextResponse.json(
        {
          success: false,
          message: firstError,
          errors: result.error.issues,
        },
        {
          status: 400,
        },
      );
    }

    const notification = result.data;

    const now = new Date();
    const publishedDate = notification.publishedAt
      ? new Date(notification.publishedAt)
      : now;

    // ----------------------------------------------------------
    // CREATE FIRESTORE DOCUMENT
    // ----------------------------------------------------------

    const payload = {
      title: notification.title,
      message: notification.message,
      type: notification.type,
      typeName: notification.typeName || null,
      typeIcon: notification.typeIcon || null,
      typeColor: notification.typeColor || null,
      imageUrl: notification.imageUrl || null,
      videoUrl: notification.videoUrl || null,
      affiliateProduct: notification.affiliateProduct || null,
      attachment: notification.attachment || null,
      targetId: notification.targetId || notification.attachment?.id || null,
      audience: notification.audience,
      isActive: notification.isActive,
      publishedAt: isNaN(publishedDate.getTime()) ? now : publishedDate,
      createdAt: isNaN(publishedDate.getTime()) ? now : publishedDate,
      updatedAt: now,
    };

    const docRef = await adminDb.collection(COLLECTION_NAME).add(payload);

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json(
      {
        success: true,
        message: "Notification created successfully.",
        data: {
          id: docRef.id,
          ...payload,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString(),
        },
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error("Admin notification POST error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to create notification.",
      },
      {
        status: 500,
      },
    );
  }
}
