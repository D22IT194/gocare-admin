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
  FieldValue,
} from "firebase-admin/firestore";

import {
  serializeFirestoreData,
} from "@/lib/firebase/serialize-firestore";

type RouteContext = {
  params: Promise<{
    medicineId: string;
  }>;
};

// ============================================================
// GET
// ============================================================

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      medicineId,
    } = await context.params;

    if (!medicineId) {
      return NextResponse.json(
        {
          success: false,
          message: "Medicine ID is required.",
        },
        { status: 400 },
      );
    }

    const document =
      await adminDb
        .collection("medicines")
        .doc(medicineId)
        .get();

    if (!document.exists) {
      return NextResponse.json(
        {
          success: false,
          message: "Medicine not found.",
        },
        { status: 404 },
      );
    }

    const data =
      serializeFirestoreData(
        document.data(),
      );

    return NextResponse.json({
      success: true,
      data: {
        id: document.id,
        ...(data as Record<string, unknown>),
      },
    });
  } catch (error) {
    console.error(
      "Medicine detail API error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load medicine.",
      },
      { status: 500 },
    );
  }
}

// ============================================================
// PATCH
// ============================================================

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      medicineId,
    } = await context.params;

    if (!medicineId) {
      return NextResponse.json(
        {
          success: false,
          message: "Medicine ID is required.",
        },
        { status: 400 },
      );
    }

    const medicineRef =
      adminDb
        .collection("medicines")
        .doc(medicineId);

    const medicineSnapshot =
      await medicineRef.get();

    if (!medicineSnapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message: "Medicine not found.",
        },
        { status: 404 },
      );
    }

    const body =
      await request.json();

    const updates: Record<
      string,
      unknown
    > = {};

    // ========================================================
    // BASIC INFORMATION
    // ========================================================

    if (
      body.name !== undefined
    ) {
      const name =
        String(
          body.name ?? "",
        ).trim();

      if (!name) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Medicine name is required.",
          },
          { status: 400 },
        );
      }

      updates.name = name;
    }

    if (
      body.genericName !==
      undefined
    ) {
      updates.genericName =
        String(
          body.genericName ?? "",
        ).trim();
    }

    // ========================================================
    // CATEGORY
    // ========================================================

    if (
      body.categoryId !==
      undefined
    ) {
      const categoryId =
        String(
          body.categoryId ?? "",
        ).trim();

      if (!categoryId) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Medicine category is required.",
          },
          { status: 400 },
        );
      }

      const category =
        await adminDb
          .collection(
            "medicineCategories",
          )
          .doc(categoryId)
          .get();

      if (!category.exists) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Selected category does not exist.",
          },
          { status: 400 },
        );
      }

      updates.categoryId =
        categoryId;

      updates.categoryName =
        String(
          category.data()?.name ??
            "",
        ).trim();
    }

    // ========================================================
    // MEDICINE INFORMATION
    // ========================================================

    if (
      body.manufacturer !==
      undefined
    ) {
      updates.manufacturer =
        String(
          body.manufacturer ?? "",
        ).trim();
    }

    if (
      body.description !==
      undefined
    ) {
      updates.description =
        String(
          body.description ?? "",
        ).trim();
    }

    if (
      body.dosage !==
      undefined
    ) {
      updates.dosage =
        String(
          body.dosage ?? "",
        ).trim();
    }

    // ========================================================
    // HOW IT WORKS
    // ========================================================

    if (
      body.howItWorks !==
      undefined
    ) {
      updates.howItWorks =
        body.howItWorks === null ||
        body.howItWorks === ""
          ? null
          : String(
              body.howItWorks,
            ).trim();
    }

    // ========================================================
    // STORAGE
    // ========================================================

    if (
      body.storage !==
      undefined
    ) {
      updates.storage =
        body.storage === null ||
        body.storage === ""
          ? null
          : String(
              body.storage,
            ).trim();
    }

    // ========================================================
    // USES
    // ========================================================

    if (
      body.uses !== undefined
    ) {
      updates.uses =
        Array.isArray(
          body.uses,
        )
          ? body.uses
              .map((item: unknown) =>
                String(item).trim(),
              )
              .filter(Boolean)
          : [];
    }

    // ========================================================
    // PRECAUTIONS
    // ========================================================

    if (
      body.precautions !==
      undefined
    ) {
      updates.precautions =
        Array.isArray(
          body.precautions,
        )
          ? body.precautions
              .map((item: unknown) =>
                String(item).trim(),
              )
              .filter(Boolean)
          : [];
    }

    // ========================================================
    // SIDE EFFECTS
    // ========================================================

    if (
      body.sideEffects !==
      undefined
    ) {
      updates.sideEffects =
        Array.isArray(
          body.sideEffects,
        )
          ? body.sideEffects
              .map((item: unknown) =>
                String(item).trim(),
              )
              .filter(Boolean)
          : [];
    }

    // ========================================================
    // INTERACTIONS
    // ========================================================

    if (
      body.interactions !==
      undefined
    ) {
      updates.interactions =
        Array.isArray(
          body.interactions,
        )
          ? body.interactions
              .map((item: unknown) =>
                String(item).trim(),
              )
              .filter(Boolean)
          : [];
    }

    // ========================================================
    // MEDIA
    // ========================================================

    if (
      body.imageUrl !==
      undefined
    ) {
      updates.imageUrl =
        body.imageUrl === null ||
        body.imageUrl === ""
          ? null
          : String(
              body.imageUrl,
            ).trim();
    }

    // ========================================================
    // PRICING
    // ========================================================

    if (
      body.price !== undefined
    ) {
      updates.price =
        body.price === null ||
        body.price === ""
          ? null
          : Number(
              body.price,
            );
    }

    if (
      body.mrp !== undefined
    ) {
      updates.mrp =
        body.mrp === null ||
        body.mrp === ""
          ? null
          : Number(
              body.mrp,
            );
    }

    if (
      body.discountPercentage !==
      undefined
    ) {
      updates.discountPercentage =
        body.discountPercentage ===
          null ||
        body.discountPercentage ===
          ""
          ? null
          : Number(
              body.discountPercentage,
            );
    }

    // ========================================================
    // AFFILIATE
    // ========================================================

    if (
      body.affiliateUrl !==
      undefined
    ) {
      updates.affiliateUrl =
        body.affiliateUrl === null ||
        body.affiliateUrl === ""
          ? null
          : String(
              body.affiliateUrl,
            ).trim();
    }

    if (body.affiliateLabel !== undefined) {
      updates.affiliateLabel =
        body.affiliateLabel === null ||
        body.affiliateLabel === ""
          ? null
          : String(body.affiliateLabel).trim();
    }

    // ========================================================
    // STATUS
    // ========================================================

    if (
      body.isActive !==
      undefined
    ) {
      updates.isActive =
        Boolean(
          body.isActive,
        );
    }

    if (
      body.isFeatured !==
      undefined
    ) {
      updates.isFeatured =
        Boolean(
          body.isFeatured,
        );
    }

    if (body.publishedAt !== undefined) {
      updates.publishedAt = body.publishedAt ? new Date(body.publishedAt) : null;
    }

    // ========================================================
    // UPDATED TIMESTAMP
    // ========================================================

    updates.updatedAt =
      FieldValue.serverTimestamp();

    // ========================================================
    // UPDATE FIRESTORE
    // ========================================================

    await medicineRef.update(
      updates,
    );

    return NextResponse.json({
      success: true,
      message:
        "Medicine updated successfully.",
    });
  } catch (error) {
    console.error(
      "Medicine update API error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to update medicine.",
      },
      { status: 500 },
    );
  }
}

// ============================================================
// DELETE = SOFT DELETE
// ============================================================

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      medicineId,
    } = await context.params;

    if (!medicineId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Medicine ID is required.",
        },
        { status: 400 },
      );
    }

    const medicineRef =
      adminDb
        .collection("medicines")
        .doc(medicineId);

    const snapshot =
      await medicineRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Medicine not found.",
        },
        { status: 404 },
      );
    }

    await medicineRef.delete();

    return NextResponse.json({
      success: true,
      message: "Medicine deleted successfully.",
    });
  } catch (error) {
    console.error("Medicine delete API error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to delete medicine.",
      },
      { status: 500 },
    );
  }
}