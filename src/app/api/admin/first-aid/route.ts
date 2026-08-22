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
import { publishAutoNotification } from "@/lib/notifications/publish-auto-notification";

const PAGE_SIZE = 20;

// ============================================================
// GET — LIST FIRST AID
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

    const categoryId =
      searchParams.get(
        "categoryId",
      );

    const active =
      searchParams.get(
        "active",
      );

    const featured =
      searchParams.get(
        "featured",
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
    // FIRESTORE QUERY
    // ========================================================

    let query:
      FirebaseFirestore.Query =
      adminDb.collection(
        "firstAid",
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

    if (featured === "true") {
      query =
        query.where(
          "isFeatured",
          "==",
          true,
        );
    }

    if (categoryId) {
      query =
        query.where(
          "categoryId",
          "==",
          categoryId,
        );
    }

    const snapshot =
      await query.get();

    // ========================================================
    // SERIALIZE
    // ========================================================

    let firstAid =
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
    // STATUS FILTER (PUBLISHED, SCHEDULED, DRAFT)
    // ========================================================

    if (active === "published") {
      firstAid = firstAid.filter((item) => {
        if (item.isActive === false) return false;
        if (!item.publishedAt) return true;
        return new Date(String(item.publishedAt)).getTime() <= Date.now();
      });
    } else if (active === "scheduled") {
      firstAid = firstAid.filter((item) => {
        if (item.isActive === false) return false;
        if (!item.publishedAt) return false;
        return new Date(String(item.publishedAt)).getTime() > Date.now();
      });
    } else if (active === "draft") {
      firstAid = firstAid.filter((item) => item.isActive === false);
    }

    if (search) {
      firstAid =
        firstAid.filter(
          (item) => {
            const title =
              String(
                item.title ??
                  "",
              ).toLowerCase();

            const description =
              String(
                item.description ??
                  "",
              ).toLowerCase();

            const category =
              String(
                item.category ??
                  "",
              ).toLowerCase();

            const slug =
              String(
                item.slug ??
                  "",
              ).toLowerCase();

            return (
              title.includes(
                search,
              ) ||
              description.includes(
                search,
              ) ||
              category.includes(
                search,
              ) ||
              slug.includes(
                search,
              )
            );
          },
        );
    }

    // ========================================================
    // SORT
    // ========================================================

    firstAid.sort(
      (a, b) => {
        const aTitle =
          String(
            a.title ?? "",
          );

        const bTitle =
          String(
            b.title ?? "",
          );

        return aTitle.localeCompare(
          bTitle,
        );
      },
    );

    // ========================================================
    // PAGINATION
    // ========================================================

    const total =
      firstAid.length;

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
      firstAid.slice(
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
      "First Aid API error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to load first aid.",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// POST — CREATE FIRST AID
// ============================================================

export async function POST(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    const body =
      await request.json();

    // ========================================================
    // BASIC VALIDATION
    // ========================================================

    const title =
      String(
        body.title ?? "",
      ).trim();

    const slug =
      String(
        body.slug ?? "",
      ).trim();

    const description =
      String(
        body.description ?? "",
      ).trim();

    const categoryId =
      String(
        body.categoryId ?? "",
      ).trim();

    const categoryName =
      String(
        body.category ?? "",
      ).trim();

    if (!title) {
      return NextResponse.json(
        {
          success: false,
          message:
            "First aid title is required.",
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
            "First aid slug is required.",
        },
        {
          status: 400,
        },
      );
    }

    if (!description) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Description is required.",
        },
        {
          status: 400,
        },
      );
    }

    if (!categoryId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "First aid category is required.",
        },
        {
          status: 400,
        },
      );
    }

    // ========================================================
    // SLUG VALIDATION
    // ========================================================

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
    // CHECK SLUG DUPLICATE
    // ========================================================

    const existingSlug =
      await adminDb
        .collection(
          "firstAid",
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
            "A first aid item with this slug already exists.",
        },
        {
          status: 409,
        },
      );
    }

    // ========================================================
    // VERIFY CATEGORY
    // ========================================================

    const category =
      await adminDb
        .collection(
          "firstAidCategories",
        )
        .doc(categoryId)
        .get();

    /*
     * We support the category collection independently from
     * medicine categories.
     *
     * If the category collection is not yet created, the API
     * will reject invalid category IDs.
     */

    if (!category.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Selected first aid category does not exist.",
        },
        {
          status: 400,
        },
      );
    }

    const firestoreCategoryName =
      String(
        category.data()
          ?.name ??
          categoryName ??
          "",
      ).trim();

    // ========================================================
    // NORMALIZE ARRAYS
    // ========================================================

    const requiredItems =
      Array.isArray(
        body.requiredItems,
      )
        ? body.requiredItems
            .map(
              (item: unknown) =>
                String(
                  item,
                ).trim(),
            )
            .filter(
              Boolean,
            )
        : [];

    const steps =
      Array.isArray(
        body.steps,
      )
        ? body.steps
            .map(
              (item: unknown) =>
                String(
                  item,
                ).trim(),
            )
            .filter(
              Boolean,
            )
        : [];

    const doNot =
      Array.isArray(
        body.doNot,
      )
        ? body.doNot
            .map(
              (item: unknown) =>
                String(
                  item,
                ).trim(),
            )
            .filter(
              Boolean,
            )
        : [];

    // ========================================================
    // CREATE DOCUMENT
    // ========================================================

    const firstAidData = {
      // ------------------------------------------------------
      // BASIC
      // ------------------------------------------------------

      title,

      slug,

      description,

      icon:
        String(
          body.icon ??
            "🩹",
        ).trim() ||
        "🩹",

      imageUrl:
        body.imageUrl
          ? String(
              body.imageUrl,
            ).trim()
          : null,

      // ------------------------------------------------------
      // CATEGORY
      // ------------------------------------------------------

      categoryId,

      category:
        firestoreCategoryName,

      // ------------------------------------------------------
      // CONTENT
      // ------------------------------------------------------

      requiredItems,

      /*
       * Keep this as string[] for Flutter compatibility.
       */
      steps,

      doNot,

      whenToCallEmergency:
        String(
          body.whenToCallEmergency ??
            "",
        ).trim(),

      // ------------------------------------------------------
      // MEDIA
      // ------------------------------------------------------

      videos:
        Array.isArray(
          body.videos,
        )
          ? body.videos
          : [],

      stepImages:
        Array.isArray(
          body.stepImages,
        )
          ? body.stepImages
          : [],

      // ------------------------------------------------------
      // RECOMMENDATIONS
      // ------------------------------------------------------

      doctorRecommendations:
        Array.isArray(
          body.doctorRecommendations,
        )
          ? body.doctorRecommendations
          : [],

      hospitalRecommendations:
        Array.isArray(
          body.hospitalRecommendations,
        )
          ? body.hospitalRecommendations
          : [],

      // ------------------------------------------------------
      // PRODUCTS
      // ------------------------------------------------------

      products:
        Array.isArray(
          body.products,
        )
          ? body.products
          : [],

      // ------------------------------------------------------
      // ADMIN
      // ------------------------------------------------------

      isActive:
        body.isActive !==
        false,

      isFeatured:
        body.isFeatured ===
        true,

      viewCount: 0,

      // ------------------------------------------------------
      // TIMESTAMPS
      // ------------------------------------------------------

      publishedAt: body.publishedAt
        ? new Date(body.publishedAt)
        : new Date(),

      createdAt: body.publishedAt
        ? new Date(body.publishedAt)
        : new Date(),

      updatedAt:
        new Date(),
    };

    const document =
      await adminDb
        .collection(
          "firstAid",
        )
        .add(
          firstAidData,
        );

    // ----------------------------------------------------------
    // AUTO NOTIFY APP USERS
    // ----------------------------------------------------------

    void publishAutoNotification({
      title: `First Aid Guide: ${body.title}`,
      message: body.description || `Learn step-by-step emergency first aid for ${body.title}.`,
      type: 'firstAid',
      targetId: document.id,
      imageUrl: body.imageUrl || null,
      attachment: {
        type: 'first_aid',
        id: document.id,
        title: body.title,
        subtitle: 'First Aid Guide',
        imageUrl: body.imageUrl || null,
        actionText: 'View Guide',
      },
      isActive: true,
    });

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
      "First Aid create error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to create first aid.",
      },
      {
        status: 500,
      },
    );
  }
}