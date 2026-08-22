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

// ============================================================
// ROUTE CONTEXT
// ============================================================

type RouteContext = {
  params: Promise<{
    emergencyId: string;
  }>;
};

// ============================================================
// GET — SINGLE EMERGENCY CONTACT
// ============================================================

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      emergencyId,
    } = await context.params;

    if (!emergencyId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Emergency contact ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    const document =
      await adminDb
        .collection(
          "emergencyContacts",
        )
        .doc(emergencyId)
        .get();

    if (!document.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Emergency contact not found.",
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
      "Emergency Contact detail error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to load emergency contact.",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// PATCH — UPDATE EMERGENCY CONTACT
// ============================================================

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      emergencyId,
    } = await context.params;

    if (!emergencyId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Emergency contact ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    const emergencyRef =
      adminDb
        .collection(
          "emergencyContacts",
        )
        .doc(emergencyId);

    const snapshot =
      await emergencyRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Emergency contact not found.",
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
              "Emergency contact name is required.",
          },
          {
            status: 400,
          },
        );
      }

      updates.name =
        name;
    }

    // ========================================================
    // DESCRIPTION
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

    // ========================================================
    // PHONE NUMBER
    // ========================================================

    if (
      body.phoneNumber !==
      undefined
    ) {
      const phoneNumber =
        String(
          body.phoneNumber ?? "",
        ).trim();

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

      updates.phoneNumber =
        phoneNumber;
    }

    // ========================================================
    // ALTERNATE PHONE
    // ========================================================

    if (
      body.alternatePhoneNumber !==
      undefined
    ) {
      updates.alternatePhoneNumber =
        body.alternatePhoneNumber
          ? String(
              body.alternatePhoneNumber,
            ).trim()
          : null;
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
              "Emergency category is required.",
          },
          {
            status: 400,
          },
        );
      }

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

      updates.categoryId =
        categoryId;

      updates.categoryName =
        String(
          categoryData?.name ??
            "",
        ).trim() || null;
    }

    // ========================================================
    // ICON
    // ========================================================

    if (
      body.icon !==
      undefined
    ) {
      updates.icon =
        String(
          body.icon ?? "🚨",
        ).trim() ||
        "🚨";
    }

    // ========================================================
    // IMAGE
    // ========================================================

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

    // ========================================================
    // ADDRESS
    // ========================================================

    if (
      body.address !==
      undefined
    ) {
      updates.address =
        body.address
          ? String(
              body.address,
            ).trim()
          : null;
    }

    // ========================================================
    // WEBSITE
    // ========================================================

    if (
      body.websiteUrl !==
      undefined
    ) {
      updates.websiteUrl =
        body.websiteUrl
          ? String(
              body.websiteUrl,
            ).trim()
          : null;
    }

    // ========================================================
    // AVAILABLE 24x7
    // ========================================================

    if (
      body.available24x7 !==
      undefined
    ) {
      updates.available24x7 =
        Boolean(
          body.available24x7,
        );
    }

    // ========================================================
    // ACTIVE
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

    if (body.publishedAt !== undefined) {
      updates.publishedAt = body.publishedAt ? new Date(body.publishedAt) : null;
    }

    // ========================================================
    // FEATURED
    // ========================================================

    if (
      body.isFeatured !==
      undefined
    ) {
      updates.isFeatured =
        Boolean(
          body.isFeatured,
        );
    }

    // ========================================================
    // PRIORITY
    // ========================================================

    if (
      body.priority !==
      undefined
    ) {
      const priority =
        Number(
          body.priority,
        );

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

      updates.priority =
        Math.floor(
          priority,
        );
    }

    // ========================================================
    // UPDATED AT
    // ========================================================

    updates.updatedAt =
      FieldValue.serverTimestamp();

    // ========================================================
    // UPDATE
    // ========================================================

    await emergencyRef.update(
      updates,
    );

    return NextResponse.json({
      success: true,

      message:
        "Emergency contact updated successfully.",
    });
  } catch (error) {
    console.error(
      "Emergency Contact update error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to update emergency contact.",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// DELETE — SOFT DELETE / DEACTIVATE
// ============================================================

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      emergencyId,
    } = await context.params;

    if (!emergencyId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Emergency contact ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    const emergencyRef =
      adminDb
        .collection(
          "emergencyContacts",
        )
        .doc(emergencyId);

    const snapshot =
      await emergencyRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Emergency contact not found.",
        },
        {
          status: 404,
        },
      );
    }

    await emergencyRef.delete();

    return NextResponse.json({
      success: true,
      message: "Emergency contact deleted successfully.",
    });
  } catch (error) {
    console.error("Emergency Contact delete error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to delete emergency contact.",
      },
      { status: 500 },
    );
  }
}