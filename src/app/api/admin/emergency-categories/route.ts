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

const PAGE_SIZE = 20;

// ============================================================
// GET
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

    const active =
      searchParams.get(
        "active",
      );

    const requestedPage =
      Number(
        searchParams.get(
          "page",
        ) ?? "1",
      );

    const page =
      Number.isFinite(
        requestedPage,
      ) &&
      requestedPage > 0
        ? Math.floor(
            requestedPage,
          )
        : 1;

    // ========================================================
    // QUERY
    // ========================================================

    let query:
      FirebaseFirestore.Query =
      adminDb.collection(
        "emergencyCategories",
      );

    if (active === "true") {
      query =
        query.where(
          "isActive",
          "==",
          true,
        );
    }

    if (active === "false") {
      query =
        query.where(
          "isActive",
          "==",
          false,
        );
    }

    const snapshot =
      await query.get();

    // ========================================================
    // SERIALIZE
    // ========================================================

    let categories =
      snapshot.docs.map(
        (doc) => {
          const data =
            serializeFirestoreData(
              doc.data(),
            ) as Record<
              string,
              unknown
            >;

          return {
            id: doc.id,
            ...data,
          };
        },
      );

    // ========================================================
    // SEARCH
    // ========================================================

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

    // ========================================================
    // SORT
    // ========================================================

    categories.sort(
      (a, b) => {
        const aPriority =
          Number(
            a.priority ?? 0,
          );

        const bPriority =
          Number(
            b.priority ?? 0,
          );

        if (
          aPriority !==
          bPriority
        ) {
          return (
            aPriority -
            bPriority
          );
        }

        const aName =
          String(
            a.name ?? "",
          );

        const bName =
          String(
            b.name ?? "",
          );

        return aName.localeCompare(
          bName,
        );
      },
    );

    // ========================================================
    // PAGINATION
    // ========================================================

    const total =
      categories.length;

    const pageSize =
      PAGE_SIZE;

    const totalPages =
      Math.ceil(
        total / pageSize,
      );

    const start =
      (page - 1) *
      pageSize;

    const data =
      categories.slice(
        start,
        start + pageSize,
      );

    return NextResponse.json({
      success: true,

      data,

      total,

      page,

      pageSize,

      totalPages,
    });
  } catch (error) {
    console.error(
      "Emergency Categories API error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to load emergency categories.",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// POST
// ============================================================

export async function POST(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    const body =
      await request.json();

    const name =
      String(
        body.name ?? "",
      ).trim();

    const slug =
      String(
        body.slug ?? "",
      ).trim();

    const description =
      String(
        body.description ??
          "",
      ).trim();

    const icon =
      String(
        body.icon ?? "",
      ).trim();

    const imageUrl =
      body.imageUrl
        ? String(
            body.imageUrl,
          ).trim()
        : null;

    const color =
      body.color
        ? String(
            body.color,
          ).trim()
        : null;

    const priority =
      Number.isFinite(
        Number(
          body.priority,
        ),
      )
        ? Math.max(
            0,
            Math.floor(
              Number(
                body.priority,
              ),
            ),
          )
        : 0;

    // ========================================================
    // VALIDATION
    // ========================================================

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

    // ========================================================
    // DUPLICATE NAME
    // ========================================================

    const existingName =
      await adminDb
        .collection(
          "emergencyCategories",
        )
        .where(
          "name",
          "==",
          name,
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
            "A category with this name already exists.",
        },
        {
          status: 409,
        },
      );
    }

    // ========================================================
    // DUPLICATE SLUG
    // ========================================================

    const existingSlug =
      await adminDb
        .collection(
          "emergencyCategories",
        )
        .where(
          "slug",
          "==",
          slug,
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
            "A category with this slug already exists.",
        },
        {
          status: 409,
        },
      );
    }

    // ========================================================
    // CREATE
    // ========================================================

    const categoryData = {
      name,

      slug,

      description:
        description || null,

      icon:
        icon || "🚨",

      imageUrl,

      color,

      priority,

      isActive:
        body.isActive !==
        false,

      createdAt:
        new Date(),

      updatedAt:
        new Date(),
    };

    const document =
      await adminDb
        .collection(
          "emergencyCategories",
        )
        .add(
          categoryData,
        );

    return NextResponse.json(
      {
        success: true,

        data: {
          id: document.id,
        },
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      "Emergency Category create error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to create emergency category.",
      },
      {
        status: 500,
      },
    );
  }
}