import { NextRequest, NextResponse } from "next/server";

import { requireSuperAdmin } from "@/lib/api/admin-auth";

import { adminDb } from "@/lib/firebase/admin";

import { serializeFirestoreData } from "@/lib/firebase/serialize-firestore";
import { publishAutoNotification } from "@/lib/notifications/publish-auto-notification";

const PAGE_SIZE = 20;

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

    /* ============================================================
     * FIRESTORE QUERY
     * ============================================================ */

    let query:
      FirebaseFirestore.Query =
      adminDb.collection(
        "medicines",
      );

    if (
      active === "true"
    ) {
      query =
        query.where(
          "isActive",
          "==",
          true,
        );
    }

    if (
      active === "false"
    ) {
      query =
        query.where(
          "isActive",
          "==",
          false,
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

    if (
      featured === "true"
    ) {
      query =
        query.where(
          "isFeatured",
          "==",
          true,
        );
    }

    const snapshot =
      await query.get();

    /* ============================================================
     * SERIALIZE
     * ============================================================ */

    let medicines =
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

    if (active === "published") {
      medicines = medicines.filter((med) => {
        if (med.isActive === false) return false;
        if (!med.publishedAt) return true;
        return new Date(String(med.publishedAt)).getTime() <= Date.now();
      });
    } else if (active === "scheduled") {
      medicines = medicines.filter((med) => {
        if (med.isActive === false) return false;
        if (!med.publishedAt) return false;
        return new Date(String(med.publishedAt)).getTime() > Date.now();
      });
    } else if (active === "draft") {
      medicines = medicines.filter((med) => med.isActive === false);
    }

    if (search) {
      medicines =
        medicines.filter(
          (medicine) => {
            const name =
              String(
                medicine.name ??
                  "",
              ).toLowerCase();

            const genericName =
              String(
                medicine.genericName ??
                  "",
              ).toLowerCase();

            const manufacturer =
              String(
                medicine.manufacturer ??
                  "",
              ).toLowerCase();

            return (
              name.includes(
                search,
              ) ||
              genericName.includes(
                search,
              ) ||
              manufacturer.includes(
                search,
              )
            );
          },
        );
    }

    /* ============================================================
     * SORT
     * ============================================================ */

    medicines.sort(
      (a, b) => {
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

    /* ============================================================
     * PAGINATION
     * ============================================================ */

    const total =
      medicines.length;

    const totalPages =
      Math.ceil(
        total /
          PAGE_SIZE,
      );

    const start =
      (page - 1) *
      PAGE_SIZE;

    const paginated =
      medicines.slice(
        start,
        start +
          PAGE_SIZE,
      );

    /* ============================================================
     * RESPONSE
     * ============================================================ */

    return NextResponse.json({
      success: true,

      data: paginated,

      total,

      page,

      pageSize:
        PAGE_SIZE,

      totalPages,
    });
  } catch (error) {
    console.error(
      "Medicines API error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to load medicines.",
      },
      {
        status: 500,
      },
    );
  }
}
export async function POST(request: NextRequest) {
  try {
    await requireSuperAdmin(request)

    const body = await request.json();

    const name = String(body.name ?? "").trim();

    const categoryId = String(body.categoryId ?? "").trim();

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message: "Medicine name is required.",
        },
        { status: 400 },
      );
    }

    if (!categoryId) {
      return NextResponse.json(
        {
          success: false,
          message: "Medicine category is required.",
        },
        { status: 400 },
      );
    }

    /*
     * Verify category exists.
     */

    const category = await adminDb
      .collection("medicineCategories")
      .doc(categoryId)
      .get();

    if (!category.exists) {
      return NextResponse.json(
        {
          success: false,
          message: "Selected medicine category does not exist.",
        },
        { status: 400 },
      );
    }

    // const body = await request.json();

    const medicineData = {
      name: body.name?.trim() ?? "",
      genericName: body.genericName?.trim() ?? "",

      categoryId: body.categoryId ?? "",

      description: body.description?.trim() ?? "",

      uses: Array.isArray(body.uses) ? body.uses : [],

      precautions: Array.isArray(body.precautions) ? body.precautions : [],

      sideEffects: Array.isArray(body.sideEffects) ? body.sideEffects : [],

      interactions: Array.isArray(body.interactions) ? body.interactions : [],

      storage: body.storage?.trim() || null,

      howItWorks: body.howItWorks?.trim() || null,

      imageUrl: body.imageUrl?.trim() || null,

      isFeatured: body.isFeatured === true,

      isActive: body.isActive !== false,

      affiliateUrl: body.affiliateUrl?.trim() || null,

      affiliateLabel: body.affiliateLabel?.trim() || null,

      viewCount: 0,

      publishedAt: body.publishedAt ? new Date(body.publishedAt) : new Date(),
      createdAt: body.publishedAt ? new Date(body.publishedAt) : new Date(),
      updatedAt: new Date(),
    };

    const document = await adminDb.collection("medicines").add(medicineData);

    // ----------------------------------------------------------
    // AUTO NOTIFY APP USERS
    // ----------------------------------------------------------

    void publishAutoNotification({
      title: `New Medicine Added: ${body.name}`,
      message: `${body.name} (${body.genericName}) is now available in the GoCare medicine catalog.`,
      type: 'medicine',
      targetId: document.id,
      imageUrl: body.imageUrl || null,
      attachment: {
        type: 'medicine',
        id: document.id,
        title: body.name,
        subtitle: body.genericName,
        imageUrl: body.imageUrl || null,
        actionText: 'View Medicine',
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
      { status: 201 },
    );
  } catch (error) {
    console.error("Medicine create error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error ? error.message : "Unable to create medicine.",
      },
      { status: 500 },
    );
  }
}
