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
    firstAidId: string;
  }>;
};

type RecommendationRecord = Record<string, unknown>;

async function enrichDoctorRecommendations(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return Promise.all(
    value.map(async (entry) => {
      const recommendation = (entry ?? {}) as RecommendationRecord;
      const doctorId = String(recommendation.doctorId ?? "").trim();
      if (!doctorId) {
        return recommendation;
      }

      const snapshot = await adminDb.collection("doctors").doc(doctorId).get();
      if (!snapshot.exists) {
        return recommendation;
      }

      const doctor = snapshot.data() as RecommendationRecord;
      return {
        ...recommendation,
        doctorId,
        doctorName: doctor.name ?? recommendation.doctorName ?? null,
        specialityName:
          doctor.specialityName ?? recommendation.specialityName ?? null,
        profileImageUrl:
          doctor.profileImageUrl ?? recommendation.profileImageUrl ?? null,
      };
    }),
  );
}

async function enrichHospitalRecommendations(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return Promise.all(
    value.map(async (entry) => {
      const recommendation = (entry ?? {}) as RecommendationRecord;
      const hospitalId = String(recommendation.hospitalId ?? "").trim();
      if (!hospitalId) {
        return recommendation;
      }

      const snapshot = await adminDb
        .collection("healthcare_facilities")
        .doc(hospitalId)
        .get();
      if (!snapshot.exists) {
        return recommendation;
      }

      const facility = snapshot.data() as RecommendationRecord;
      return {
        ...recommendation,
        hospitalId,
        hospitalName: facility.name ?? recommendation.hospitalName ?? null,
        city: facility.city ?? recommendation.city ?? null,
        typeName:
          facility.typeName ?? facility.type ?? recommendation.typeName ?? null,
      };
    }),
  );
}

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
      firstAidId,
    } = await context.params;

    if (!firstAidId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "First aid ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    const document =
      await adminDb
        .collection(
          "firstAid",
        )
        .doc(firstAidId)
        .get();

    if (!document.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            "First aid not found.",
        },
        {
          status: 404,
        },
      );
    }

    const data =
      serializeFirestoreData(
        document.data(),
      ) as Record<string, unknown>;

    const doctorRecommendations = await enrichDoctorRecommendations(
      data.doctorRecommendations,
    );
    const hospitalRecommendations = await enrichHospitalRecommendations(
      data.hospitalRecommendations,
    );

    return NextResponse.json({
      success: true,
      data: {
        id: document.id,
        ...data,
        doctorRecommendations,
        hospitalRecommendations,
      },
    });
  } catch (error) {
    console.error(
      "First Aid detail API error:",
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
// PATCH
// ============================================================

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      firstAidId,
    } = await context.params;

    if (!firstAidId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "First aid ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    const firstAidRef =
      adminDb
        .collection(
          "firstAid",
        )
        .doc(firstAidId);

    const snapshot =
      await firstAidRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            "First aid not found.",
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
    // BASIC
    // ========================================================

    if (
      body.title !==
      undefined
    ) {
      const title =
        String(
          body.title,
        ).trim();

      if (!title) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Title is required.",
          },
          {
            status: 400,
          },
        );
      }

      updates.title =
        title;
    }

    if (
      body.slug !==
      undefined
    ) {
      const slug =
        String(
          body.slug,
        ).trim();

      if (!slug) {
        return NextResponse.json(
          {
            success: false,
            message:
              "Slug is required.",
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

      // Check duplicate slug
      const duplicate =
        await adminDb
          .collection(
            "firstAid",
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
            firstAidId,
        );

      if (
        duplicateExists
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

      updates.slug =
        slug;
    }

    if (
      body.description !==
      undefined
    ) {
      updates.description =
        String(
          body.description ??
            "",
        ).trim();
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

    // ========================================================
    // CATEGORY
    // ========================================================

    if (
      body.categoryId !==
      undefined
    ) {
      const categoryId =
        String(
          body.categoryId ??
            "",
        ).trim();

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

      const category =
        await adminDb
          .collection(
            "firstAidCategories",
          )
          .doc(categoryId)
          .get();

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

      updates.categoryId =
        categoryId;

      updates.category =
        String(
          category.data()
            ?.name ?? "",
        ).trim();
    }

    // ========================================================
    // CONTENT
    // ========================================================

    if (
      body.requiredItems !==
      undefined
    ) {
      updates.requiredItems =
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
    }

    if (
      body.steps !==
      undefined
    ) {
      updates.steps =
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
    }

    if (
      body.doNot !==
      undefined
    ) {
      updates.doNot =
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
    }

    if (
      body.whenToCallEmergency !==
      undefined
    ) {
      updates.whenToCallEmergency =
        String(
          body.whenToCallEmergency ??
            "",
        ).trim();
    }

    // ========================================================
    // MEDIA
    // ========================================================

    if (
      body.videos !==
      undefined
    ) {
      updates.videos =
        Array.isArray(
          body.videos,
        )
          ? body.videos
          : [];
    }

    if (
      body.stepImages !==
      undefined
    ) {
      updates.stepImages =
        Array.isArray(
          body.stepImages,
        )
          ? body.stepImages
          : [];
    }

    // ========================================================
    // RECOMMENDATIONS
    // ========================================================

    if (
      body.doctorRecommendations !==
      undefined
    ) {
      updates.doctorRecommendations =
        Array.isArray(
          body.doctorRecommendations,
        )
          ? body.doctorRecommendations
          : [];
    }

    if (
      body.hospitalRecommendations !==
      undefined
    ) {
      updates.hospitalRecommendations =
        Array.isArray(
          body.hospitalRecommendations,
        )
          ? body.hospitalRecommendations
          : [];
    }

    // ========================================================
    // PRODUCTS
    // ========================================================

    if (
      body.products !==
      undefined
    ) {
      updates.products =
        Array.isArray(
          body.products,
        )
          ? body.products
          : [];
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

    if (
      body.publishedAt !==
      undefined
    ) {
      updates.publishedAt = body.publishedAt
        ? new Date(body.publishedAt)
        : null;
    }

    // ========================================================
    // TIMESTAMP
    // ========================================================

    updates.updatedAt =
      FieldValue.serverTimestamp();

    await firstAidRef.update(
      updates,
    );

    return NextResponse.json({
      success: true,

      message:
        "First aid updated successfully.",
    });
  } catch (error) {
    console.error(
      "First Aid update API error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to update first aid.",
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// DELETE — HARD DELETE
// ============================================================

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      firstAidId,
    } = await context.params;

    if (!firstAidId) {
      return NextResponse.json(
        {
          success: false,
          message:
            "First aid ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    const firstAidRef =
      adminDb
        .collection(
          "firstAid",
        )
        .doc(firstAidId);

    const snapshot =
      await firstAidRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            "First aid not found.",
        },
        {
          status: 404,
        },
      );
    }

    await firstAidRef.delete();

    return NextResponse.json({
      success: true,
      message: "First aid deleted successfully.",
    });
  } catch (error) {
    console.error("First Aid delete API error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to delete first aid.",
      },
      { status: 500 },
    );
  }
}