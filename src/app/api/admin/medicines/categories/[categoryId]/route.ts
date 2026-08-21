import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  FieldValue,
} from "firebase-admin/firestore";

import {
  requireSuperAdmin,
} from "@/lib/api/admin-auth";

import {
  adminDb,
} from "@/lib/firebase/admin";

type RouteContext = {
  params: Promise<{
    categoryId: string;
  }>;
};

// ============================================================
// GET CATEGORY
// ============================================================

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const { categoryId } =
      await context.params;

    if (!categoryId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Category ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    const snapshot =
      await adminDb
        .collection(
          "medicineCategories",
        )
        .doc(categoryId)
        .get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Medicine category not found.",
        },
        {
          status: 404,
        },
      );
    }

    const data = snapshot.data();

    return NextResponse.json({
      success: true,

      data: {
        id: snapshot.id,

        name:
          data?.name ?? "",

        description:
          data?.description ?? "",

        imageUrl:
          data?.imageUrl ?? "",

        iconName:
          data?.iconName ?? "",

        isActive:
          data?.isActive !== false,

        sortOrder:
          Number(
            data?.sortOrder ?? 0,
          ),
      },
    });
  } catch (error) {
    console.error(
      "Get medicine category error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to load category.",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// PATCH CATEGORY
// ============================================================

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const { categoryId } =
      await context.params;

    if (!categoryId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Category ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    const body =
      await request.json();

    const categoryRef =
      adminDb
        .collection(
          "medicineCategories",
        )
        .doc(categoryId);

    const snapshot =
      await categoryRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Medicine category not found.",
        },
        {
          status: 404,
        },
      );
    }

    const updateData: Record<
      string,
      unknown
    > = {
      updatedAt:
        FieldValue.serverTimestamp(),
    };

    if (
      typeof body.name === "string"
    ) {
      const name =
        body.name.trim();

      if (!name) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Category name is required.",
          },
          {
            status: 400,
          },
        );
      }

      updateData.name = name;
    }

    if (
      typeof body.description ===
      "string"
    ) {
      updateData.description =
        body.description.trim();
    }

    if (
      typeof body.imageUrl ===
      "string"
    ) {
      updateData.imageUrl =
        body.imageUrl.trim();
    }

    if (
      typeof body.iconName ===
      "string"
    ) {
      updateData.iconName =
        body.iconName.trim();
    }

    if (
      typeof body.isActive ===
      "boolean"
    ) {
      updateData.isActive =
        body.isActive;
    }

    if (
      typeof body.sortOrder ===
      "number"
    ) {
      updateData.sortOrder =
        body.sortOrder;
    }

    await categoryRef.update(
      updateData,
    );

    const updatedSnapshot =
      await categoryRef.get();

    const data =
      updatedSnapshot.data();

    return NextResponse.json({
      success: true,

      message:
        "Medicine category updated successfully.",

      data: {
        id:
          updatedSnapshot.id,

        name:
          data?.name ?? "",

        description:
          data?.description ?? "",

        imageUrl:
          data?.imageUrl ?? "",

        iconName:
          data?.iconName ?? "",

        isActive:
          data?.isActive !== false,

        sortOrder:
          Number(
            data?.sortOrder ?? 0,
          ),
      },
    });
  } catch (error) {
    console.error(
      "Update medicine category error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to update category.",
      },
      {
        status: 500,
      },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request);

    const { categoryId } = await context.params;

    if (!categoryId) {
      return NextResponse.json(
        {
          success: false,
          message: "Category ID is required.",
        },
        { status: 400 },
      );
    }

    const categoryRef = adminDb
      .collection("medicineCategories")
      .doc(categoryId);

    const snapshot = await categoryRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message: "Medicine category not found.",
        },
        { status: 404 },
      );
    }

    const inUse = await adminDb
      .collection("medicines")
      .where("categoryId", "==", categoryId)
      .limit(1)
      .get();

    if (!inUse.empty) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This category is used by medicines and cannot be deleted.",
        },
        { status: 409 },
      );
    }

    await categoryRef.delete();

    return NextResponse.json({
      success: true,
      message: "Medicine category deleted successfully.",
    });
  } catch (error) {
    console.error("Delete medicine category error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to delete category.",
      },
      { status: 500 },
    );
  }
}