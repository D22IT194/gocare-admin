import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

import { requireSuperAdmin } from '@/lib/api/admin-auth';
import { adminDb } from '@/lib/firebase/admin';
import { serializeFirestoreData } from '@/lib/firebase/serialize-firestore';

// ============================================================
// CONSTANTS
// ============================================================

const COLLECTION_NAME = 'blogs';

// ============================================================
// ROUTE CONTEXT
// ============================================================

type RouteContext = {
  params: Promise<{
    blogId: string;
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
      const doctorId = String(recommendation.doctorId ?? '').trim();
      if (!doctorId) {
        return recommendation;
      }

      const snapshot = await adminDb.collection('doctors').doc(doctorId).get();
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
      const hospitalId = String(recommendation.hospitalId ?? '').trim();
      if (!hospitalId) {
        return recommendation;
      }

      const snapshot = await adminDb
        .collection('healthcare_facilities')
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

function omitUndefined(value: unknown): unknown {
  if (value === undefined) {
    return undefined;
  }

  if (value === null || typeof value !== "object") {
    return value;
  }

  if (value instanceof Date) {
    return value;
  }

  if (Array.isArray(value)) {
    return value
      .map((item) => omitUndefined(item))
      .filter((item) => item !== undefined);
  }

  const output: Record<string, unknown> = {};

  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    if (nested === undefined) {
      continue;
    }

    const cleaned = omitUndefined(nested);
    if (cleaned !== undefined) {
      output[key] = cleaned;
    }
  }

  return output;
}

function compactBlogPayload(data: Record<string, unknown>) {
  const imageUrls = Array.isArray(data.imageUrls)
    ? data.imageUrls
        .map((url) => String(url ?? "").trim())
        .filter(Boolean)
    : [];

  const videos = Array.isArray(data.videos)
    ? data.videos.filter(
        (video) =>
          video &&
          typeof video === "object" &&
          String((video as { url?: string }).url ?? "").trim(),
      )
    : [];

  const doctorRecommendations = Array.isArray(data.doctorRecommendations)
    ? data.doctorRecommendations.filter(
        (item) =>
          item &&
          typeof item === "object" &&
          String((item as { doctorId?: string }).doctorId ?? "").trim(),
      )
    : [];

  const hospitalRecommendations = Array.isArray(data.hospitalRecommendations)
    ? data.hospitalRecommendations.filter(
        (item) =>
          item &&
          typeof item === "object" &&
          String((item as { hospitalId?: string }).hospitalId ?? "").trim(),
      )
    : [];

  const affiliateProducts = Array.isArray(data.affiliateProducts)
    ? data.affiliateProducts.filter(
        (item) =>
          item &&
          typeof item === "object" &&
          String((item as { name?: string }).name ?? "").trim(),
      )
    : [];

  return omitUndefined({
    ...data,
    imageUrls,
    imageUrl: String(data.imageUrl ?? "").trim() || imageUrls[0] || "",
    videos,
    videoUrl:
      String(data.videoUrl ?? "").trim() ||
      (videos[0] as { url?: string } | undefined)?.url ||
      null,
    doctorRecommendations,
    hospitalRecommendations,
    affiliateProducts,
  });
}

// ============================================================
// VALIDATION
// ============================================================

const updateBlogSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required.')
    .max(200)
    .optional(),

  description: z
    .string()
    .trim()
    .min(1, 'Description is required.')
    .max(2000)
    .optional(),

  category: z
    .string()
    .trim()
    .min(1, 'Category is required.')
    .max(100)
    .optional(),

  readTime: z
    .string()
    .trim()
    .min(1, 'Read time is required.')
    .max(50)
    .optional(),

  imageUrl: z
    .string()
    .trim()
    .optional(),

  imageUrls: z.array(z.string().trim()).optional(),

  videoUrl: z
    .string()
    .trim()
    .nullable()
    .optional()
    .transform((value) => {
      if (!value || value.length === 0) {
        return null;
      }

      return value;
    }),

  videos: z
    .array(
      z.object({
        id: z.string(),
        url: z.string().trim().optional().or(z.literal('')),
        title: z.string().optional().or(z.literal('')),
      }),
    )
    .optional(),

  authorName: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .optional(),

  authorRole: z
    .string()
    .trim()
    .min(1)
    .max(100)
    .optional(),

  publishedAt: z
    .string()
    .trim()
    .min(1)
    .optional(),

  content: z
    .string()
    .trim()
    .min(1)
    .optional(),

  tags: z
    .array(
      z.string().trim().min(1),
    )
    .optional(),

  doctorRecommendations: z.array(z.any()).optional(),
  hospitalRecommendations: z.array(z.any()).optional(),
  affiliateProducts: z.array(z.any()).optional(),

  isFeatured: z
    .boolean()
    .optional(),

  isSponsored: z
    .boolean()
    .optional(),
});

// ============================================================
// GET SINGLE BLOG
// ============================================================

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    // ----------------------------------------------------------
    // SECURITY
    // ----------------------------------------------------------

    await requireSuperAdmin(request)

    // ----------------------------------------------------------
    // PARAMS
    // ----------------------------------------------------------

    const { blogId } =
      await context.params;

    if (!blogId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Blog ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    // ----------------------------------------------------------
    // FIRESTORE
    // ----------------------------------------------------------

    const document =
      await adminDb
        .collection(COLLECTION_NAME)
        .doc(blogId)
        .get();

    if (!document.exists) {
      return NextResponse.json(
        {
          success: false,
          message: 'Blog not found.',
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

    const imageUrls = Array.isArray(data.imageUrls)
      ? (data.imageUrls as string[]).filter(Boolean)
      : data.imageUrl
        ? [String(data.imageUrl)]
        : [];

    const videos = Array.isArray(data.videos)
      ? data.videos
      : data.videoUrl
        ? [{ id: document.id, url: String(data.videoUrl), title: '' }]
        : [];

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
        imageUrl: imageUrls[0] ?? data.imageUrl ?? '',
        imageUrls,
        videoUrl:
          (videos as Array<{ url?: string }>)[0]?.url ??
          data.videoUrl ??
          null,
        videos,
        doctorRecommendations,
        hospitalRecommendations,
        affiliateProducts: Array.isArray(data.affiliateProducts)
          ? data.affiliateProducts
          : [],
      },
    });
  } catch (error) {
    console.error(
      'Admin blog GET error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to load blog.',
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// UPDATE BLOG
// ============================================================

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    // ----------------------------------------------------------
    // SECURITY
    // ----------------------------------------------------------

    await requireSuperAdmin(request)

    // ----------------------------------------------------------
    // PARAMS
    // ----------------------------------------------------------

    const { blogId } =
      await context.params;

    if (!blogId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Blog ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    // ----------------------------------------------------------
    // CHECK DOCUMENT
    // ----------------------------------------------------------

    const blogRef =
      adminDb
        .collection(COLLECTION_NAME)
        .doc(blogId);

    const existing =
      await blogRef.get();

    if (!existing.exists) {
      return NextResponse.json(
        {
          success: false,
          message: 'Blog not found.',
        },
        {
          status: 404,
        },
      );
    }

    // ----------------------------------------------------------
    // REQUEST BODY
    // ----------------------------------------------------------

    const body =
      await request.json();

    // ----------------------------------------------------------
    // VALIDATE
    // ----------------------------------------------------------

    const result =
      updateBlogSchema.safeParse(
        body,
      );

    if (!result.success) {
      const firstError =
        Object.values(result.error.flatten().fieldErrors).flat()[0] ??
        result.error.issues[0]?.message ??
        'Invalid blog data.';

      return NextResponse.json(
        {
          success: false,
          message: firstError,
          errors: result.error.flatten().fieldErrors,
        },
        {
          status: 400,
        },
      );
    }

    const updates = compactBlogPayload({
      ...result.data,
      updatedAt: new Date(),
    }) as Record<string, unknown>;

    await blogRef.update(updates);

    // ----------------------------------------------------------
    // GET UPDATED DOCUMENT
    // ----------------------------------------------------------

    const updated =
      await blogRef.get();

    const serialized =
      serializeFirestoreData(
        updated.data(),
      );

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json({
      success: true,

      message:
        'Blog updated successfully.',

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
      'Admin blog PATCH error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to update blog.',
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// DELETE BLOG
// ============================================================

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    // ----------------------------------------------------------
    // SECURITY
    // ----------------------------------------------------------

    await requireSuperAdmin(request)

    // ----------------------------------------------------------
    // PARAMS
    // ----------------------------------------------------------

    const { blogId } =
      await context.params;

    if (!blogId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Blog ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    // ----------------------------------------------------------
    // DOCUMENT
    // ----------------------------------------------------------

    const blogRef =
      adminDb
        .collection(COLLECTION_NAME)
        .doc(blogId);

    const existing =
      await blogRef.get();

    if (!existing.exists) {
      return NextResponse.json(
        {
          success: false,
          message: 'Blog not found.',
        },
        {
          status: 404,
        },
      );
    }

    // ----------------------------------------------------------
    // DELETE
    // ----------------------------------------------------------

    await blogRef.delete();

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json({
      success: true,
      message:
        'Blog deleted successfully.',
    });
  } catch (error) {
    console.error(
      'Admin blog DELETE error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to delete blog.',
      },
      {
        status: 500,
      },
    );
  }
}