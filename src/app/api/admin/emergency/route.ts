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
// GET — LIST EMERGENCY CONTACTS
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
      searchParams
        .get("categoryId")
        ?.trim() ?? "";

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
    // QUERY
    // ========================================================

    let query:
      FirebaseFirestore.Query =
      adminDb.collection(
        "emergencyContacts",
      );

    if (categoryId) {
      query =
        query.where(
          "categoryId",
          "==",
          categoryId,
        );
    }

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

    if (featured === "false") {
      query =
        query.where(
          "isFeatured",
          "==",
          false,
        );
    }

    const snapshot =
      await query.get();

    // ========================================================
    // SERIALIZE
    // ========================================================

    let contacts =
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
      contacts = contacts.filter((c) => {
        if (c.isActive === false) return false;
        if (!c.publishedAt) return true;
        return new Date(String(c.publishedAt)).getTime() <= Date.now();
      });
    } else if (active === "scheduled") {
      contacts = contacts.filter((c) => {
        if (c.isActive === false) return false;
        if (!c.publishedAt) return false;
        return new Date(String(c.publishedAt)).getTime() > Date.now();
      });
    } else if (active === "draft") {
      contacts = contacts.filter((c) => c.isActive === false);
    }

    // ========================================================
    // SEARCH
    // ========================================================

    if (search) {
      contacts =
        contacts.filter(
          (contact) => {
            const name =
              String(
                contact.name ??
                  "",
              ).toLowerCase();

            const phoneNumber =
              String(
                contact.phoneNumber ??
                  "",
              ).toLowerCase();

            const description =
              String(
                contact.description ??
                  "",
              ).toLowerCase();

            const categoryName =
              String(
                contact.categoryName ??
                  "",
              ).toLowerCase();

            return (
              name.includes(
                search,
              ) ||
              phoneNumber.includes(
                search,
              ) ||
              description.includes(
                search,
              ) ||
              categoryName.includes(
                search,
              )
            );
          },
        );
    }

    // ========================================================
    // SORT
    // ========================================================

    contacts.sort(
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
      contacts.length;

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
      contacts.slice(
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
      "Emergency Contacts API error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to load emergency contacts.",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// POST — CREATE EMERGENCY CONTACT
// ============================================================

export async function POST(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    const body =
      await request.json();

    // ========================================================
    // BASIC INFORMATION
    // ========================================================

    const name =
      String(
        body.name ?? "",
      ).trim();

    const description =
      String(
        body.description ?? "",
      ).trim();

    const phoneNumber =
      String(
        body.phoneNumber ?? "",
      ).trim();

    const alternatePhoneNumber =
      String(
        body.alternatePhoneNumber ??
          "",
      ).trim();

    // ========================================================
    // CATEGORY
    // ========================================================

    const categoryId =
      String(
        body.categoryId ?? "",
      ).trim();

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Emergency contact name is required.",
        },
        {
          status: 400,
        },
      );
    }

    if (!phoneNumber) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Phone number is required.",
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
            "Emergency category is required.",
        },
        {
          status: 400,
        },
      );
    }

    // ========================================================
    // VERIFY CATEGORY
    // ========================================================

    const category =
      await adminDb
        .collection(
          "emergencyCategories",
        )
        .doc(categoryId)
        .get();

    if (!category.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Selected emergency category does not exist.",
        },
        {
          status: 400,
        },
      );
    }

    const categoryData =
      category.data();

    const categoryName =
      String(
        categoryData?.name ??
          "",
      ).trim();

    // ========================================================
    // OTHER FIELDS
    // ========================================================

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

    const address =
      body.address
        ? String(
            body.address,
          ).trim()
        : null;

    const websiteUrl =
      body.websiteUrl
        ? String(
            body.websiteUrl,
          ).trim()
        : null;

    const available24x7 =
      body.available24x7 !==
      false;

    const isActive =
      body.isActive !==
      false;

    const isFeatured =
      body.isFeatured ===
      true;

    const priority =
      body.priority ===
        null ||
      body.priority ===
        ""
        ? 0
        : Number(
            body.priority,
          );

    // ========================================================
    // VALIDATE PRIORITY
    // ========================================================

    if (
      !Number.isFinite(
        priority,
      ) ||
      priority < 0
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Priority must be a valid non-negative number.",
        },
        {
          status: 400,
        },
      );
    }

    // ========================================================
    // CREATE
    // ========================================================

    const emergencyData = {
      name,

      description:
        description ||
        null,

      phoneNumber,

      alternatePhoneNumber:
        alternatePhoneNumber ||
        null,

      categoryId,

      categoryName:
        categoryName ||
        null,

      icon:
        icon ||
        "🚨",

      imageUrl,

      address,

      websiteUrl,

      available24x7,

      isActive,

      isFeatured,

      priority,

      viewCount: 0,

      publishedAt: body.publishedAt ? new Date(body.publishedAt) : new Date(),
      createdAt: body.publishedAt ? new Date(body.publishedAt) : new Date(),
      updatedAt: new Date(),
    };

    const document =
      await adminDb
        .collection(
          "emergencyContacts",
        )
        .add(
          emergencyData,
        );

    // ----------------------------------------------------------
    // AUTO NOTIFY APP USERS
    // ----------------------------------------------------------

    void publishAutoNotification({
      title: `Emergency Contact: ${body.name}`,
      message: `Emergency service ${body.name} (${body.phoneNumber}) is now active in GoCare.`,
      type: 'emergency',
      targetId: document.id,
      imageUrl: body.imageUrl || null,
      attachment: {
        type: 'emergency_contact',
        id: document.id,
        title: body.name,
        subtitle: body.phoneNumber,
        imageUrl: body.imageUrl || null,
        actionText: 'View Contact',
      },
      isActive: true,
    });

    return NextResponse.json(
      {
        success: true,

        data: {
          id: document.id,
        },

        message:
          "Emergency contact created successfully.",
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      "Emergency Contact create error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to create emergency contact.",
      },
      {
        status: 500,
      },
    );
  }
}