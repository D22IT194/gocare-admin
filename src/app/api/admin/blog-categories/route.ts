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

const DEFAULT_PAGE = 1;

const DEFAULT_PAGE_SIZE = 20;

const MAX_PAGE_SIZE = 100;

// ============================================================
// VALIDATION
// ============================================================

const blogCategorySchema =
  z.object({
    name: z
      .string()
      .trim()
      .min(
        1,
        "Category name is required.",
      )
      .max(
        100,
        "Category name must be 100 characters or less.",
      ),

    slug: z
      .string()
      .trim()
      .min(
        1,
        "Slug is required.",
      )
      .max(
        100,
        "Slug must be 100 characters or less.",
      )
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        "Slug can only contain lowercase letters, numbers, and hyphens.",
      ),

    description: z
      .string()
      .trim()
      .max(
        500,
        "Description must be 500 characters or less.",
      )
      .optional()
      .or(z.literal("")),

    imageUrl: z
      .string()
      .trim()
      .optional()
      .or(z.literal("")),

    isActive: z
      .boolean()
      .default(true),
  });

// ============================================================
// GET BLOG CATEGORIES
// ============================================================

export async function GET(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    const {
      searchParams,
    } = new URL(
      request.url,
    );

    const search =
      searchParams
        .get("search")
        ?.trim()
        .toLowerCase() ?? "";

    const activeParam =
      searchParams.get(
        "active",
      );

    const requestedPage =
      Number(
        searchParams.get(
          "page",
        ),
      );

    const requestedPageSize =
      Number(
        searchParams.get(
          "pageSize",
        ),
      );

    const page =
      Number.isFinite(
        requestedPage,
      ) &&
      requestedPage > 0
        ? Math.floor(
            requestedPage,
          )
        : DEFAULT_PAGE;

    const pageSize =
      Number.isFinite(
        requestedPageSize,
      ) &&
      requestedPageSize > 0
        ? Math.min(
            Math.floor(
              requestedPageSize,
            ),
            MAX_PAGE_SIZE,
          )
        : DEFAULT_PAGE_SIZE;

    // ----------------------------------------------------------
    // LOAD ALL CATEGORIES
    // ----------------------------------------------------------

    const snapshot =
      await adminDb
        .collection(
          COLLECTION_NAME,
        )
        .get();

    let categories =
      snapshot.docs.map(
        (doc) => ({
          id: doc.id,

          ...(serializeFirestoreData(
            doc.data(),
          ) as Record<
            string,
            unknown
          >),
        }),
      );

    // ----------------------------------------------------------
    // SEARCH
    // ----------------------------------------------------------

    if (search) {
      categories =
        categories.filter(
          (category) => {
            const name =
              String(
                category.name ??
                  "",
              ).toLowerCase();

            const slug =
              String(
                category.slug ??
                  "",
              ).toLowerCase();

            const description =
              String(
                category.description ??
                  "",
              ).toLowerCase();

            return (
              name.includes(
                search,
              ) ||
              slug.includes(
                search,
              ) ||
              description.includes(
                search,
              )
            );
          },
        );
    }

    // ----------------------------------------------------------
    // ACTIVE FILTER
    // ----------------------------------------------------------

    if (
      activeParam ===
      "true"
    ) {
      categories =
        categories.filter(
          (category) =>
            category.isActive ===
            true,
        );
    }

    if (
      activeParam ===
      "false"
    ) {
      categories =
        categories.filter(
          (category) =>
            category.isActive ===
            false,
        );
    }

    // ----------------------------------------------------------
    // SORT
    // ----------------------------------------------------------

    categories.sort(
      (a, b) => {
        const nameA =
          String(
            a.name ?? "",
          ).toLowerCase();

        const nameB =
          String(
            b.name ?? "",
          ).toLowerCase();

        return nameA.localeCompare(
          nameB,
        );
      },
    );

    // ----------------------------------------------------------
    // PAGINATION
    // ----------------------------------------------------------

    const total =
      categories.length;

    const totalPages =
      Math.ceil(
        total / pageSize,
      );

    const safePage =
      totalPages > 0
        ? Math.min(
            page,
            totalPages,
          )
        : 1;

    const start =
      (safePage - 1) *
      pageSize;

    const paginated =
      categories.slice(
        start,
        start + pageSize,
      );

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json({
      success: true,

      data: paginated,

      total,

      page: safePage,

      pageSize,

      totalPages,

      message:
        "Blog categories loaded successfully.",
    });
  } catch (error) {
    console.error(
      "Admin blog categories GET error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to load blog categories.",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// CREATE BLOG CATEGORY
// ============================================================

export async function POST(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    const body =
      await request.json();

    const result =
      blogCategorySchema.safeParse(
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

    const category =
      result.data;

    // ----------------------------------------------------------
    // CHECK DUPLICATE NAME
    // ----------------------------------------------------------

    const existingName =
      await adminDb
        .collection(
          COLLECTION_NAME,
        )
        .where(
          "name",
          "==",
          category.name,
        )
        .limit(1)
        .get();

    if (
      !existingName.empty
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

    // ----------------------------------------------------------
    // CHECK DUPLICATE SLUG
    // ----------------------------------------------------------

    const existingSlug =
      await adminDb
        .collection(
          COLLECTION_NAME,
        )
        .where(
          "slug",
          "==",
          category.slug,
        )
        .limit(1)
        .get();

    if (
      !existingSlug.empty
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

    // ----------------------------------------------------------
    // CREATE
    // ----------------------------------------------------------

    const now =
      new Date();

    const docRef =
      await adminDb
        .collection(
          COLLECTION_NAME,
        )
        .add({
          name:
            category.name,

          slug:
            category.slug,

          description:
            category.description ||
            "",

          imageUrl:
            category.imageUrl ||
            "",

          isActive:
            category.isActive,

          createdAt:
            now,

          updatedAt:
            now,
        });

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json(
      {
        success: true,

        message:
          "Blog category created successfully.",

        data: {
          id: docRef.id,

          name:
            category.name,

          slug:
            category.slug,

          description:
            category.description ||
            "",

          imageUrl:
            category.imageUrl ||
            "",

          isActive:
            category.isActive,

          createdAt:
            now.toISOString(),

          updatedAt:
            now.toISOString(),
        },
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      "Admin blog category POST error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to create blog category.",
      },
      {
        status: 500,
      },
    );
  }
}