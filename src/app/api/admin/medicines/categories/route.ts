import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  requireSuperAdmin,
} from "@/lib/api/admin-auth";

import {
  adminDb,
} from "@/lib/firebase/admin";

import {
  serializeFirestoreData,
} from "@/lib/firebase/serialize-firestore";

import {
  medicineCategorySchema,
} from "@/features/medicines/categories/schemas/medicine-category-schema";



const COLLECTION_NAME =
  "medicineCategories";


export async function GET(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    const snapshot = await adminDb
      .collection(COLLECTION_NAME)
      .orderBy("sortOrder", "asc")
      .get();

    const categories = snapshot.docs.map(
      (doc) => ({
        id: doc.id,
        ...(
          serializeFirestoreData(
            doc.data(),
          ) as Record<string, unknown>
        ),
      }),
    );

    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error(
      "Get medicine categories error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load medicine categories.",
      },
      {
        status: 500,
      },
    );
  }
}

export async function POST(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    const body =
      await request.json();

    const parsed =
      medicineCategorySchema.safeParse(
        body,
      );

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid category data.",
          errors:
            parsed.error.flatten()
              .fieldErrors,
        },
        {
          status: 400,
        },
      );
    }

    const data = parsed.data;

    const name = data.name.trim();

    // Prevent duplicate category names.
    const existing =
      await adminDb
        .collection(COLLECTION_NAME)
        .where(
          "name",
          "==",
          name,
        )
        .limit(1)
        .get();

    if (!existing.empty) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A medicine category with this name already exists.",
        },
        {
          status: 409,
        },
      );
    }

    const now =
      new Date();

    const docRef =
      adminDb
        .collection(COLLECTION_NAME)
        .doc();

    await docRef.set({
      name,

      description:
        data.description?.trim() ||
        null,

      imageUrl:
        data.imageUrl?.trim() ||
        null,

      iconName:
        data.iconName?.trim() ||
        null,

      isActive:
        data.isActive,

      sortOrder:
        data.sortOrder,

      createdAt:
        now,

      updatedAt:
        now,
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "Medicine category created successfully.",
        data: {
          id: docRef.id,
        },
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      "Create medicine category error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to create medicine category.",
      },
      {
        status: 500,
      },
    );
  }
}