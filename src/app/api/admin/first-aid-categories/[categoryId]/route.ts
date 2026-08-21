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
    categoryId: string;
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
      categoryId,
    } = await context.params;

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

    const document =
      await adminDb
        .collection(
          "firstAidCategories",
        )
        .doc(categoryId)
        .get();

    if (!document.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            "First aid category not found.",
        },
        {
          status: 404,
        },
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

        ...(data as Record<
          string,
          unknown
        >),
      },
    });
  } catch (error) {
    console.error(
      "First Aid Category detail error:",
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
// PATCH
// ============================================================

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      categoryId,
    } = await context.params;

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

    const categoryRef =
      adminDb
        .collection(
          "firstAidCategories",
        )
        .doc(categoryId);

    const snapshot =
      await categoryRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            "First aid category not found.",
        },
        {
          status: 404,
        },
      );
    }

    const body =
      await request.json();

    const updates: Record<
      string,
      unknown
    > = {};

    // ========================================================
    // NAME
    // ========================================================

    if (
      body.name !==
      undefined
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
              "Category name is required.",
          },
          {
            status: 400,
          },
        );
      }

      const duplicate =
        await adminDb
          .collection(
            "firstAidCategories",
          )
          .where(
            "name",
            "==",
            name,
          )
          .limit(5)
          .get();

      const duplicateExists =
        duplicate.docs.some(
          (doc) =>
            doc.id !==
            categoryId,
        );

      if (
        duplicateExists
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "A category with this name already exists.",
          },
          {
            status: 409,
          },
        );
      }

      updates.name =
        name;
    }

    // ========================================================
    // SLUG
    // ========================================================

    if (
      body.slug !==
      undefined
    ) {
      const slug =
        String(
          body.slug ?? "",
        ).trim();

      if (!slug) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Category slug is required.",
          },
          {
            status: 400,
          },
        );
      }

      const validSlug =
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

      if (
        !validSlug.test(
          slug,
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Slug can only contain lowercase letters, numbers and hyphens.",
          },
          {
            status: 400,
          },
        );
      }

      const duplicate =
        await adminDb
          .collection(
            "firstAidCategories",
          )
          .where(
            "slug",
            "==",
            slug,
          )
          .limit(5)
          .get();

      const duplicateExists =
        duplicate.docs.some(
          (doc) =>
            doc.id !==
            categoryId,
        );

      if (
        duplicateExists
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              "A category with this slug already exists.",
          },
          {
            status: 409,
          },
        );
      }

      updates.slug =
        slug;
    }

    // ========================================================
    // OTHER FIELDS
    // ========================================================

    if (
      body.description !==
      undefined
    ) {
      updates.description =
        body.description
          ? String(
              body.description,
            ).trim()
          : null;
    }

    if (
      body.icon !==
      undefined
    ) {
      updates.icon =
        String(
          body.icon ??
            "🩹",
        ).trim() ||
        "🩹";
    }

    if (
      body.imageUrl !==
      undefined
    ) {
      updates.imageUrl =
        body.imageUrl
          ? String(
              body.imageUrl,
            ).trim()
          : null;
    }

    if (
      body.isActive !==
      undefined
    ) {
      updates.isActive =
        Boolean(
          body.isActive,
        );
    }

    updates.updatedAt =
      FieldValue.serverTimestamp();

    await categoryRef.update(
      updates,
    );

    return NextResponse.json({
      success: true,

      message:
        "First aid category updated successfully.",
    });
  } catch (error) {
    console.error(
      "First Aid Category update error:",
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

// ============================================================
// DELETE — HARD DELETE (blocked if first aid guides still use it)
// ============================================================

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      categoryId,
    } = await context.params;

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

    const categoryRef =
      adminDb
        .collection(
          "firstAidCategories",
        )
        .doc(categoryId);

    const snapshot =
      await categoryRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message: "First aid category not found.",
        },
        { status: 404 },
      );
    }

    const inUse = await adminDb
      .collection("firstAid")
      .where("categoryId", "==", categoryId)
      .limit(1)
      .get();

    if (!inUse.empty) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This category is used by first aid guides and cannot be deleted.",
        },
        { status: 409 },
      );
    }

    await categoryRef.delete();

    return NextResponse.json({
      success: true,
      message: "First aid category deleted successfully.",
    });
  } catch (error) {
    console.error("First Aid Category delete error:", error);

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