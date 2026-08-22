import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

import { requireSuperAdmin } from "@/lib/api/admin-auth";
import { adminDb } from "@/lib/firebase/admin";
import { serializeFirestoreData } from "@/lib/firebase/serialize-firestore";

// ============================================================
// CONSTANTS
// ============================================================

const COLLECTION_NAME = "notification_types";

type RouteContext = {
  params: Promise<{
    typeId: string;
  }>;
};

// ============================================================
// VALIDATION SCHEMA (PARTIAL)
// ============================================================

const updateNotificationTypeSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(100)
    .optional(),

  code: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .regex(
      /^[a-zA-Z0-9_-]+$/,
      "Code can only contain letters, numbers, hyphens, or underscores.",
    )
    .optional(),

  description: z.string().trim().max(500).optional().or(z.literal("")),

  icon: z.string().trim().optional().or(z.literal("")),

  color: z.string().trim().optional().or(z.literal("")),

  isActive: z.boolean().optional(),
});

// ============================================================
// GET SINGLE NOTIFICATION TYPE
// ============================================================

export async function GET(request: NextRequest, context: RouteContext) {
  try {
    await requireSuperAdmin(request);

    const { typeId } = await context.params;

    if (!typeId) {
      return NextResponse.json(
        { success: false, message: "Type ID is required." },
        { status: 400 },
      );
    }

    const doc = await adminDb.collection(COLLECTION_NAME).doc(typeId).get();

    if (!doc.exists) {
      return NextResponse.json(
        { success: false, message: "Notification type not found." },
        { status: 404 },
      );
    }

    const data = serializeFirestoreData(doc.data()) as Record<string, unknown>;

    return NextResponse.json({
      success: true,
      data: {
        id: doc.id,
        ...data,
      },
    });
  } catch (error) {
    console.error("Admin notification type GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load notification type.",
      },
      { status: 500 },
    );
  }
}

// ============================================================
// UPDATE NOTIFICATION TYPE
// ============================================================

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    await requireSuperAdmin(request);

    const { typeId } = await context.params;

    if (!typeId) {
      return NextResponse.json(
        { success: false, message: "Type ID is required." },
        { status: 400 },
      );
    }

    const docRef = adminDb.collection(COLLECTION_NAME).doc(typeId);
    const existing = await docRef.get();

    if (!existing.exists) {
      return NextResponse.json(
        { success: false, message: "Notification type not found." },
        { status: 404 },
      );
    }

    const body = await request.json();
    const result = updateNotificationTypeSchema.safeParse(body);

    if (!result.success) {
      const firstError =
        Object.values(result.error.flatten().fieldErrors).flat()[0] ??
        result.error.issues[0]?.message ??
        "Invalid notification type data.";

      return NextResponse.json(
        {
          success: false,
          message: firstError,
          errors: result.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const updates = result.data;

    // Check duplicate code if changing code
    if (updates.code) {
      const existingWithCode = await adminDb
        .collection(COLLECTION_NAME)
        .where("code", "==", updates.code)
        .limit(2)
        .get();

      const duplicate = existingWithCode.docs.some((doc) => doc.id !== typeId);

      if (duplicate) {
        return NextResponse.json(
          {
            success: false,
            message: "A notification type with this code already exists.",
          },
          { status: 409 },
        );
      }
    }

    await docRef.update({
      ...updates,
      updatedAt: new Date(),
    });

    const updated = await docRef.get();
    const serialized = serializeFirestoreData(updated.data());

    return NextResponse.json({
      success: true,
      message: "Notification type updated successfully.",
      data: {
        id: updated.id,
        ...(serialized as Record<string, unknown>),
      },
    });
  } catch (error) {
    console.error("Admin notification type PATCH error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to update notification type.",
      },
      { status: 500 },
    );
  }
}

// ============================================================
// DELETE NOTIFICATION TYPE
// ============================================================

export async function DELETE(request: NextRequest, context: RouteContext) {
  try {
    await requireSuperAdmin(request);

    const { typeId } = await context.params;

    if (!typeId) {
      return NextResponse.json(
        { success: false, message: "Type ID is required." },
        { status: 400 },
      );
    }

    const docRef = adminDb.collection(COLLECTION_NAME).doc(typeId);
    const existing = await docRef.get();

    if (!existing.exists) {
      return NextResponse.json(
        { success: false, message: "Notification type not found." },
        { status: 404 },
      );
    }

    const data = existing.data();
    const code = String(data?.code ?? "");

    // Check if in use by existing notifications
    if (code) {
      const inUse = await adminDb
        .collection("notifications")
        .where("type", "==", code)
        .limit(1)
        .get();

      if (!inUse.empty) {
        return NextResponse.json(
          {
            success: false,
            message:
              "This notification type is currently in use by existing notifications. Deactivate it instead.",
          },
          { status: 409 },
        );
      }
    }

    await docRef.delete();

    return NextResponse.json({
      success: true,
      message: "Notification type deleted successfully.",
    });
  } catch (error) {
    console.error("Admin notification type DELETE error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to delete notification type.",
      },
      { status: 500 },
    );
  }
}
