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
  'medicalEquipment';

// ============================================================
// ROUTE CONTEXT
// ============================================================

type RouteContext = {
  params: Promise<{
    equipmentId: string;
  }>;
};

// ============================================================
// VALIDATION
// ============================================================

const stringArraySchema = z
  .array(
    z
      .string()
      .trim()
      .min(
        1,
        'Item cannot be empty.',
      ),
  );

const updateMedicalEquipmentSchema =
  z.object({
    // ----------------------------------------------------------
    // BASIC INFORMATION
    // ----------------------------------------------------------

    name: z
      .string()
      .trim()
      .min(
        1,
        'Equipment name is required.',
      )
      .max(
        150,
        'Equipment name must be 150 characters or less.',
      )
      .optional(),

    category: z
      .string()
      .trim()
      .min(
        1,
        'Category is required.',
      )
      .max(
        100,
        'Category must be 100 characters or less.',
      )
      .optional(),

    brand: z
      .string()
      .trim()
      .max(
        100,
        'Brand must be 100 characters or less.',
      )
      .optional()
      .or(z.literal('')),

    description: z
      .string()
      .trim()
      .min(
        1,
        'Description is required.',
      )
      .max(
        1000,
        'Description must be 1000 characters or less.',
      )
      .optional(),

    // ----------------------------------------------------------
    // CONTENT
    // ----------------------------------------------------------

    features:
      stringArraySchema.optional(),

    usageInstructions:
      stringArraySchema.optional(),

    considerations:
      stringArraySchema.optional(),

    // ----------------------------------------------------------
    // MEDIA
    // ----------------------------------------------------------

    imageUrl: z
      .string()
      .trim()
      .optional()
      .or(z.literal('')),

    affiliateUrl: z
      .string()
      .trim()
      .url('Enter a valid affiliate URL.')
      .optional()
      .or(z.literal('')),

    affiliateLabel: z
      .string()
      .trim()
      .max(
        80,
        'Affiliate label must be 80 characters or less.',
      )
      .optional()
      .or(z.literal('')),

    // ----------------------------------------------------------
    // FLAGS
    // ----------------------------------------------------------

    isFeatured:
      z
        .boolean()
        .optional(),

    isSponsored:
      z
        .boolean()
        .optional(),

    isActive:
      z
        .boolean()
        .optional(),
  });

// ============================================================
// GET SINGLE MEDICAL EQUIPMENT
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
    // PARAMETER
    // ----------------------------------------------------------

    const {
      equipmentId,
    } = await context.params;

    if (!equipmentId) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Medical equipment ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    // ----------------------------------------------------------
    // FIRESTORE DOCUMENT
    // ----------------------------------------------------------

    const equipmentRef =
      adminDb
        .collection(
          COLLECTION_NAME,
        )
        .doc(equipmentId);

    const document =
      await equipmentRef.get();

    // ----------------------------------------------------------
    // NOT FOUND
    // ----------------------------------------------------------

    if (!document.exists) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Medical equipment not found.',
        },
        {
          status: 404,
        },
      );
    }

    // ----------------------------------------------------------
    // SERIALIZE
    // ----------------------------------------------------------

    const data =
      serializeFirestoreData(
        document.data(),
      );

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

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
      'Admin medical equipment GET error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to load medical equipment.',
      },
      {
        status:
          error instanceof Error &&
          error.message
            .toLowerCase()
            .includes(
              'access denied',
            )
            ? 403
            : 500,
      },
    );
  }
}

// ============================================================
// UPDATE MEDICAL EQUIPMENT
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
    // PARAMETER
    // ----------------------------------------------------------

    const {
      equipmentId,
    } = await context.params;

    if (!equipmentId) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Medical equipment ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    // ----------------------------------------------------------
    // DOCUMENT REFERENCE
    // ----------------------------------------------------------

    const equipmentRef =
      adminDb
        .collection(
          COLLECTION_NAME,
        )
        .doc(equipmentId);

    const existing =
      await equipmentRef.get();

    // ----------------------------------------------------------
    // NOT FOUND
    // ----------------------------------------------------------

    if (!existing.exists) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Medical equipment not found.',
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
      updateMedicalEquipmentSchema.safeParse(
        body,
      );

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Invalid medical equipment data.',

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

    if (
      updates.name
    ) {
      const duplicateSnapshot =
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

      const duplicateExists =
        duplicateSnapshot.docs.some(
          (document) =>
            document.id !==
            equipmentId,
        );

      if (
        duplicateExists
      ) {
        return NextResponse.json(
          {
            success: false,

            message:
              'Medical equipment with this name already exists.',
          },
          {
            status: 409,
          },
        );
      }
    }

    // ----------------------------------------------------------
    // NORMALIZE OPTIONAL STRINGS
    // ----------------------------------------------------------

    const normalizedUpdates: Record<
      string,
      unknown
    > = {
      ...updates,

      updatedAt:
        new Date(),
    };

    if (
      updates.brand !==
      undefined
    ) {
      normalizedUpdates.brand =
        updates.brand
          ? updates.brand
          : null;
    }

    if (
      updates.imageUrl !==
      undefined
    ) {
      normalizedUpdates.imageUrl =
        updates.imageUrl
          ? updates.imageUrl
          : null;
    }

    if (
      updates.affiliateUrl !==
      undefined
    ) {
      normalizedUpdates.affiliateUrl =
        updates.affiliateUrl
          ? updates.affiliateUrl
          : null;
    }

    if (
      updates.affiliateLabel !==
      undefined
    ) {
      normalizedUpdates.affiliateLabel =
        updates.affiliateLabel
          ? updates.affiliateLabel
          : null;
    }

    if (
      updates.publishedAt !==
      undefined
    ) {
      normalizedUpdates.publishedAt =
        updates.publishedAt
          ? new Date(updates.publishedAt)
          : null;
    }

    // ----------------------------------------------------------
    // UPDATE
    // ----------------------------------------------------------

    await equipmentRef.update(
      normalizedUpdates,
    );

    // ----------------------------------------------------------
    // GET UPDATED DOCUMENT
    // ----------------------------------------------------------

    const updated =
      await equipmentRef.get();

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
        'Medical equipment updated successfully.',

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
      'Admin medical equipment PATCH error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to update medical equipment.',
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// DELETE MEDICAL EQUIPMENT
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
    // PARAMETER
    // ----------------------------------------------------------

    const {
      equipmentId,
    } = await context.params;

    if (!equipmentId) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Medical equipment ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    // ----------------------------------------------------------
    // DOCUMENT REFERENCE
    // ----------------------------------------------------------

    const equipmentRef =
      adminDb
        .collection(
          COLLECTION_NAME,
        )
        .doc(equipmentId);

    const existing =
      await equipmentRef.get();

    // ----------------------------------------------------------
    // NOT FOUND
    // ----------------------------------------------------------

    if (!existing.exists) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Medical equipment not found.',
        },
        {
          status: 404,
        },
      );
    }

    // ----------------------------------------------------------
    // DELETE
    // ----------------------------------------------------------

    await equipmentRef.delete();

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json({
      success: true,

      message:
        'Medical equipment deleted successfully.',
    });
  } catch (error) {
    console.error(
      'Admin medical equipment DELETE error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to delete medical equipment.',
      },
      {
        status: 500,
      },
    );
  }
}