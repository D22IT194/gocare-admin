import { NextRequest, NextResponse } from "next/server";

import { requireSuperAdmin } from "@/lib/api/admin-auth";
import { adminDb } from "@/lib/firebase/admin";
import { serializeFirestoreData } from "@/lib/firebase/serialize-firestore";
import { notificationTypeSchema } from "@/features/notifications/schemas/notification-type-schema";
import { DEFAULT_NOTIFICATION_TYPES } from "@/features/notifications/types/notification-type";

// ============================================================
// CONSTANTS
// ============================================================

const COLLECTION_NAME = "notification_types";

// ============================================================
// SEED DEFAULT TYPES (IF EMPTY)
// ============================================================

async function seedIfEmpty() {
  const snapshot = await adminDb.collection(COLLECTION_NAME).limit(1).get();

  if (!snapshot.empty) {
    return;
  }

  const batch = adminDb.batch();
  const now = new Date();

  for (const item of DEFAULT_NOTIFICATION_TYPES) {
    const docRef = adminDb.collection(COLLECTION_NAME).doc();
    batch.set(docRef, {
      ...item,
      createdAt: now,
      updatedAt: now,
    });
  }

  await batch.commit();
}

// ============================================================
// GET NOTIFICATION TYPES
// ============================================================

export async function GET(request: NextRequest) {
  try {
    await requireSuperAdmin(request);

    // Auto seed default types on first fetch if empty
    await seedIfEmpty();

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim().toLowerCase() ?? "";
    const active = searchParams.get("active");

    const snapshot = await adminDb.collection(COLLECTION_NAME).get();

    let types = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...(serializeFirestoreData(doc.data()) as Record<string, unknown>),
    }));

    if (search) {
      types = types.filter((item) => {
        const name = String(item.name ?? "").toLowerCase();
        const code = String(item.code ?? "").toLowerCase();
        const desc = String(item.description ?? "").toLowerCase();
        return (
          name.includes(search) ||
          code.includes(search) ||
          desc.includes(search)
        );
      });
    }

    if (active === "true") {
      types = types.filter((item) => item.isActive !== false);
    } else if (active === "false") {
      types = types.filter((item) => item.isActive === false);
    }

    types.sort((a, b) => {
      const nameA = String(a.name ?? "").toLowerCase();
      const nameB = String(b.name ?? "").toLowerCase();
      return nameA.localeCompare(nameB);
    });

    return NextResponse.json({
      success: true,
      data: types,
      total: types.length,
    });
  } catch (error) {
    console.error("Admin notification types GET error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load notification types.",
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
// CREATE NOTIFICATION TYPE
// ============================================================

export async function POST(request: NextRequest) {
  try {
    await requireSuperAdmin(request);

    const body = await request.json();
    const result = notificationTypeSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid notification type data.",
          errors: result.error.flatten().fieldErrors,
        },
        { status: 400 },
      );
    }

    const item = result.data;

    // Check duplicate code
    const existingCode = await adminDb
      .collection(COLLECTION_NAME)
      .where("code", "==", item.code)
      .limit(1)
      .get();

    if (!existingCode.empty) {
      return NextResponse.json(
        {
          success: false,
          message: "A notification type with this code already exists.",
        },
        { status: 409 },
      );
    }

    const now = new Date();

    const docRef = await adminDb.collection(COLLECTION_NAME).add({
      name: item.name,
      code: item.code,
      description: item.description || "",
      icon: item.icon || "bell",
      color: item.color || "blue",
      isSystem: false,
      isActive: item.isActive,
      createdAt: now,
      updatedAt: now,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Notification type created successfully.",
        data: {
          id: docRef.id,
          ...item,
          isSystem: false,
          createdAt: now.toISOString(),
          updatedAt: now.toISOString(),
        },
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Admin notification type POST error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to create notification type.",
      },
      { status: 500 },
    );
  }
}
