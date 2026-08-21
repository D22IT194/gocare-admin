import {
  NextRequest,
  NextResponse,
} from "next/server";

import { z } from "zod";

import {
  requireSuperAdmin,
} from "@/lib/api/admin-auth";

import {
  adminDb,
} from "@/lib/firebase/admin";

import {
  serializeFirestoreData,
} from "@/lib/firebase/serialize-firestore";

// ============================================================
// CONSTANTS
// ============================================================

const COLLECTION_NAME =
  "blogCategories";

// ============================================================
// PARAMS
// ============================================================

type RouteContext = {
  params: Promise<{
    categoryId: string;
  }>;
};

// ============================================================
// VALIDATION
// ============================================================

const updateBlogCategorySchema =
  z.object({
    name: z
      .string()
      .trim()
      .min(
        1,
        "Category name is required.",
      )
      .max(100)
      .optional(),

    slug: z
      .string()
      .trim()
      .min(
        1,
        "Slug is required.",
      )
      .max(100)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug can only contain lowercase letters, numbers, and hyphens.",
      )
      .optional(),

    description: z
      .string()
      .trim()
      .max(500)
      .optional()
      .or(z.literal("")),

    imageUrl: z
      .string()
      .trim()
      .optional()
      .or(z.literal("")),

    isActive: z
      .boolean()
      .optional(),
  });

// ============================================================
// GET SINGLE CATEGORY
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
            "Blog category ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    const categoryRef =
      adminDb
        .collection(
          COLLECTION_NAME,
        )
        .doc(categoryId);

    const document =
      await categoryRef.get();

    if (!document.exists) {
      return NextResponse.json(
        {
          success: false,

          message:
            "Blog category not found.",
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
      "Admin blog category GET error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to load blog category.",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// UPDATE CATEGORY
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
            "Blog category ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    const categoryRef =
      adminDb
        .collection(
          COLLECTION_NAME,
        )
        .doc(categoryId);

    const existing =
      await categoryRef.get();

    if (!existing.exists) {
      return NextResponse.json(
        {
          success: false,

          message:
            "Blog category not found.",
        },
        {
          status: 404,
        },
      );
    }

    const body =
      await request.json();

    const result =
      updateBlogCategorySchema.safeParse(
        body,
      );

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            "Invalid blog category data.",

          errors:
            result.error.flatten()
              .fieldErrors,
        },
        {
          status: 400,
        },
      );
    }

    const updates =
      result.data;

    // ----------------------------------------------------------
    // DUPLICATE NAME
    // ----------------------------------------------------------

    if (updates.name) {
      const duplicate =
        await adminDb
          .collection(
            COLLECTION_NAME,
          )
          .where(
            "name",
            "==",
            updates.name,
          )
          .limit(10)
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
              "A blog category with this name already exists.",
          },
          {
            status: 409,
          },
        );
      }
    }

    // ----------------------------------------------------------
    // DUPLICATE SLUG
    // ----------------------------------------------------------

    if (updates.slug) {
      const duplicate =
        await adminDb
          .collection(
            COLLECTION_NAME,
          )
          .where(
            "slug",
            "==",
            updates.slug,
          )
          .limit(10)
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
              "A blog category with this slug already exists.",
          },
          {
            status: 409,
          },
        );
      }
    }

    // ----------------------------------------------------------
    // UPDATE
    // ----------------------------------------------------------

    await categoryRef.update({
      ...updates,

      updatedAt:
        new Date(),
    });

    // ----------------------------------------------------------
    // GET UPDATED DOCUMENT
    // ----------------------------------------------------------

    const updated =
      await categoryRef.get();

    const serialized =
      serializeFirestoreData(
        updated.data(),
      );

    return NextResponse.json({
      success: true,

      message:
        "Blog category updated successfully.",

      data: {
        id: updated.id,

        ...(serialized as Record<
          string,
          unknown
        >),
      },
    });
  } catch (error) {
    console.error(
      "Admin blog category PATCH error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to update blog category.",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// DELETE CATEGORY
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
            "Blog category ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    const categoryRef =
      adminDb
        .collection(
          COLLECTION_NAME,
        )
        .doc(categoryId);

    const existing =
      await categoryRef.get();

    if (!existing.exists) {
      return NextResponse.json(
        {
          success: false,

          message:
            "Blog category not found.",
        },
        {
          status: 404,
        },
      );
    }

    const categoryData = existing.data() as {
      name?: string;
      slug?: string;
    };

    const name = String(categoryData?.name ?? "").trim();
    const slug = String(categoryData?.slug ?? "").trim();

    const [byName, bySlug, byId] = await Promise.all([
      name
        ? adminDb
            .collection("blogs")
            .where("category", "==", name)
            .limit(1)
            .get()
        : Promise.resolve({ empty: true }),
      slug
        ? adminDb
            .collection("blogs")
            .where("category", "==", slug)
            .limit(1)
            .get()
        : Promise.resolve({ empty: true }),
      adminDb
        .collection("blogs")
        .where("category", "==", categoryId)
        .limit(1)
        .get(),
    ]);

    if (!byName.empty || !bySlug.empty || !byId.empty) {
      return NextResponse.json(
        {
          success: false,
          message:
            "This category is used by blog articles and cannot be deleted.",
        },
        { status: 409 },
      );
    }

    await categoryRef.delete();

    return NextResponse.json({
      success: true,
      message: "Blog category deleted successfully.",
    });
  } catch (error) {
    console.error("Admin blog category DELETE error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to delete blog category.",
      },
      { status: 500 },
    );
  }
}