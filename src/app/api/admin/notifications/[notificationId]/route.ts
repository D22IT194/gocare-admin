import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { requireSuperAdmin } from "@/lib/api/admin-auth";
import { adminDb } from "@/lib/firebase/admin";
import { serializeFirestoreData } from "@/lib/firebase/serialize-firestore";
import {
  notificationAffiliateProductSchema,
  notificationAttachmentSchema,
} from "@/features/notifications/schemas/notification-schema";

// ============================================================
// CONSTANTS
// ============================================================

const COLLECTION_NAME = "notifications";

// ============================================================
// ROUTE CONTEXT
// ============================================================

type RouteContext = {
  params: Promise<{
    notificationId: string;
  }>;
};

// ============================================================
// VALIDATION SCHEMA (PARTIAL UPDATE)
// ============================================================

const updateNotificationSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(120)
    .optional(),

  message: z
    .string()
    .trim()
    .min(3, "Message must be at least 3 characters.")
    .max(500)
    .optional(),

  type: z.string().trim().min(1).optional(),
  typeName: z.string().trim().optional().or(z.literal("")),
  typeIcon: z.string().trim().optional().or(z.literal("")),
  typeColor: z.string().trim().optional().or(z.literal("")),

  imageUrl: z.string().trim().optional().or(z.literal("")),
  videoUrl: z.string().trim().optional().or(z.literal("")),

  affiliateProduct: notificationAffiliateProductSchema.nullable().optional(),
  attachment: notificationAttachmentSchema.nullable().optional(),

  targetId: z.string().trim().max(100).optional().or(z.literal("")),

  audience: z.enum(["all", "android", "ios"]).optional(),

  isActive: z.boolean().optional(),

  publishedAt: z.string().trim().nullable().optional().or(z.literal("")),
});

// ============================================================
// GET SINGLE NOTIFICATION
// ============================================================

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    // ----------------------------------------------------------
    // SECURITY
    // ----------------------------------------------------------

    await requireSuperAdmin(request);

    // ----------------------------------------------------------
    // PARAMS
    // ----------------------------------------------------------

    const { notificationId } = await context.params;

    if (!notificationId) {
      return NextResponse.json(
        {
          success: false,
          message: "Notification ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    // ----------------------------------------------------------
    // FIRESTORE
    // ----------------------------------------------------------

    const document = await adminDb
      .collection(COLLECTION_NAME)
      .doc(notificationId)
      .get();

    if (!document.exists) {
      return NextResponse.json(
        {
          success: false,
          message: "Notification not found.",
        },
        {
          status: 404,
        },
      );
    }

    const data = serializeFirestoreData(document.data()) as Record<
      string,
      unknown
    >;

    return NextResponse.json({
      success: true,
      data: {
        id: document.id,
        ...data,
      },
    });
  } catch (error) {
    console.error("Admin notification GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load notification.",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// UPDATE NOTIFICATION
// ============================================================

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    // ----------------------------------------------------------
    // SECURITY
    // ----------------------------------------------------------

    await requireSuperAdmin(request);

    // ----------------------------------------------------------
    // PARAMS
    // ----------------------------------------------------------

    const { notificationId } = await context.params;

    if (!notificationId) {
      return NextResponse.json(
        {
          success: false,
          message: "Notification ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    // ----------------------------------------------------------
    // CHECK DOCUMENT
    // ----------------------------------------------------------

    const notificationRef = adminDb
      .collection(COLLECTION_NAME)
      .doc(notificationId);

    const existing = await notificationRef.get();

    if (!existing.exists) {
      return NextResponse.json(
        {
          success: false,
          message: "Notification not found.",
        },
        {
          status: 404,
        },
      );
    }

    // ----------------------------------------------------------
    // REQUEST BODY
    // ----------------------------------------------------------

    const body = await request.json();

    // ----------------------------------------------------------
    // VALIDATE
    // ----------------------------------------------------------

    const result = updateNotificationSchema.safeParse(body);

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

    const updates: Record<string, unknown> = {};

    if (result.data.title !== undefined) updates.title = result.data.title;
    if (result.data.message !== undefined) updates.message = result.data.message;
    if (result.data.type !== undefined) updates.type = result.data.type;
    if (result.data.typeName !== undefined) updates.typeName = result.data.typeName || null;
    if (result.data.typeIcon !== undefined) updates.typeIcon = result.data.typeIcon || null;
    if (result.data.typeColor !== undefined) updates.typeColor = result.data.typeColor || null;
    if (result.data.imageUrl !== undefined) updates.imageUrl = result.data.imageUrl || null;
    if (result.data.videoUrl !== undefined) updates.videoUrl = result.data.videoUrl || null;
    if (result.data.affiliateProduct !== undefined) updates.affiliateProduct = result.data.affiliateProduct;
    if (result.data.attachment !== undefined) updates.attachment = result.data.attachment;
    if (result.data.targetId !== undefined) updates.targetId = result.data.targetId || null;
    if (result.data.audience !== undefined) updates.audience = result.data.audience;
    if (result.data.isActive !== undefined) updates.isActive = result.data.isActive;
    if (result.data.publishedAt !== undefined) {
      if (result.data.publishedAt) {
        const pDate = new Date(result.data.publishedAt);
        updates.publishedAt = isNaN(pDate.getTime()) ? new Date() : pDate;
      } else {
        updates.publishedAt = null;
      }
    }

    updates.updatedAt = new Date();

    await notificationRef.update(updates);

    // ----------------------------------------------------------
    // GET UPDATED DOCUMENT
    // ----------------------------------------------------------

    const updated = await notificationRef.get();

    const serialized = serializeFirestoreData(updated.data());

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json({
      success: true,

      message: "Notification updated successfully.",

      data: {
        id: updated.id,
        ...(serialized as Record<string, unknown>),
      },
    });
  } catch (error) {
    console.error("Admin notification PATCH error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to update notification.",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// DELETE NOTIFICATION
// ============================================================

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    // ----------------------------------------------------------
    // SECURITY
    // ----------------------------------------------------------

    await requireSuperAdmin(request);

    // ----------------------------------------------------------
    // PARAMS
    // ----------------------------------------------------------

    const { notificationId } = await context.params;

    if (!notificationId) {
      return NextResponse.json(
        {
          success: false,
          message: "Notification ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    // ----------------------------------------------------------
    // DOCUMENT
    // ----------------------------------------------------------

    const notificationRef = adminDb
      .collection(COLLECTION_NAME)
      .doc(notificationId);

    const existing = await notificationRef.get();

    if (!existing.exists) {
      return NextResponse.json(
        {
          success: false,
          message: "Notification not found.",
        },
        {
          status: 404,
        },
      );
    }

    // ----------------------------------------------------------
    // DELETE
    // ----------------------------------------------------------

    await notificationRef.delete();

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json({
      success: true,
      message: "Notification deleted successfully.",
    });
  } catch (error) {
    console.error("Admin notification DELETE error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to delete notification.",
      },
      {
        status: 500,
      },
    );
  }
}
