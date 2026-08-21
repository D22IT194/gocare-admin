import {
  NextRequest,
  NextResponse,
} from 'next/server';

import { z } from 'zod';

import {
  requireSuperAdmin,
} from '@/lib/api/admin-auth';

import {
  adminDb,
} from '@/lib/firebase/admin';

import {
  serializeFirestoreData,
} from '@/lib/firebase/serialize-firestore';



// ============================================================
// CONSTANTS
// ============================================================

const COLLECTION_NAME =
  'medicalEquipmentCategories';

// ============================================================
// ROUTE CONTEXT
// ============================================================

type RouteContext = {
  params: Promise<{
    categoryId: string;
  }>;
};

// ============================================================
// UPDATE SCHEMA
// ============================================================

const updateCategorySchema =
  z.object({
    name: z
      .string()
      .trim()
      .min(
        1,
        'Category name is required.',
      )
      .max(100)
      .optional(),

    slug: z
      .string()
      .trim()
      .min(
        1,
        'Slug is required.',
      )
      .max(100)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Slug can only contain lowercase letters, numbers, and hyphens.',
      )
      .optional(),

    description: z
      .string()
      .trim()
      .max(500)
      .optional()
      .or(z.literal('')),

    imageUrl: z
      .string()
      .trim()
      .optional()
      .or(z.literal('')),

    sortOrder: z
      .number()
      .int()
      .min(0)
      .optional(),

    isActive:
      z.boolean().optional(),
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
            'Medical equipment category ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    // --------------------------------------------------------
    // DOCUMENT
    // --------------------------------------------------------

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
            'Medical equipment category not found.',
        },
        {
          status: 404,
        },
      );
    }

    // --------------------------------------------------------
    // SERIALIZE
    // --------------------------------------------------------

    const data =
      serializeFirestoreData(
        document.data(),
      );

    // --------------------------------------------------------
    // RESPONSE
    // --------------------------------------------------------

    return NextResponse.json({
      success: true,

      data: {
        id:
          document.id,

        ...(data as Record<
          string,
          unknown
        >),
      },
    });
  } catch (error) {
    console.error(
      'Medical equipment category GET error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to load medical equipment category.',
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
            'Medical equipment category ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    // --------------------------------------------------------
    // DOCUMENT
    // --------------------------------------------------------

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
            'Medical equipment category not found.',
        },
        {
          status: 404,
        },
      );
    }

    // --------------------------------------------------------
    // BODY
    // --------------------------------------------------------

    const body =
      await request.json();

    const result =
      updateCategorySchema.safeParse(
        body,
      );

    if (
      !result.success
    ) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Invalid medical equipment category data.',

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

    // --------------------------------------------------------
    // DUPLICATE NAME
    // --------------------------------------------------------

    if (updates.name) {
      const snapshot =
        await adminDb
          .collection(
            COLLECTION_NAME,
          )
          .where(
            'name',
            '==',
            updates.name,
          )
          .limit(10)
          .get();

      const duplicate =
        snapshot.docs.some(
          (doc) =>
            doc.id !==
            categoryId,
        );

      if (duplicate) {
        return NextResponse.json(
          {
            success: false,

            message:
              'A medical equipment category with this name already exists.',
          },
          {
            status: 409,
          },
        );
      }
    }

    // --------------------------------------------------------
    // DUPLICATE SLUG
    // --------------------------------------------------------

    if (updates.slug) {
      const snapshot =
        await adminDb
          .collection(
            COLLECTION_NAME,
          )
          .where(
            'slug',
            '==',
            updates.slug,
          )
          .limit(10)
          .get();

      const duplicate =
        snapshot.docs.some(
          (doc) =>
            doc.id !==
            categoryId,
        );

      if (duplicate) {
        return NextResponse.json(
          {
            success: false,

            message:
              'A medical equipment category with this slug already exists.',
          },
          {
            status: 409,
          },
        );
      }
    }

    // --------------------------------------------------------
    // UPDATE
    // --------------------------------------------------------

    await categoryRef.update({
      ...updates,

      updatedAt:
        new Date(),
    });

    // --------------------------------------------------------
    // GET UPDATED DOCUMENT
    // --------------------------------------------------------

    const updated =
      await categoryRef.get();

    const serialized =
      serializeFirestoreData(
        updated.data(),
      );

    // --------------------------------------------------------
    // RESPONSE
    // --------------------------------------------------------

    return NextResponse.json({
      success: true,

      message:
        'Medical equipment category updated successfully.',

      data: {
        id:
          updated.id,

        ...(serialized as Record<
          string,
          unknown
        >),
      },
    });
  } catch (error) {
    console.error(
      'Medical equipment category PATCH error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to update medical equipment category.',
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// DEACTIVATE CATEGORY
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
            'Medical equipment category ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    // --------------------------------------------------------
    // DOCUMENT
    // --------------------------------------------------------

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
            'Medical equipment category not found.',
        },
        {
          status: 404,
        },
      );
    }

    // --------------------------------------------------------
    // IN USE CHECK
    // --------------------------------------------------------

    const data = existing.data() ?? {};
    const name = String(data.name ?? '').trim();
    const slug = String(data.slug ?? '').trim();

    const equipmentRef = adminDb.collection('medicalEquipment');
    const [byName, bySlug] = await Promise.all([
      name
        ? equipmentRef.where('category', '==', name).limit(1).get()
        : Promise.resolve({ empty: true }),
      slug && slug !== name
        ? equipmentRef.where('category', '==', slug).limit(1).get()
        : Promise.resolve({ empty: true }),
    ]);

    if (!byName.empty || !bySlug.empty) {
      return NextResponse.json(
        {
          success: false,
          message:
            'This category is used by medical equipment and cannot be deleted.',
        },
        {
          status: 409,
        },
      );
    }

    await categoryRef.delete();

    return NextResponse.json({
      success: true,
      message:
        'Medical equipment category deleted successfully.',
    });
  } catch (error) {
    console.error(
      'Medical equipment category DELETE error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to delete medical equipment category.',
      },
      {
        status: 500,
      },
    );
  }
}