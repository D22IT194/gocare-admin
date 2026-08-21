import {
  NextRequest,
  NextResponse,
} from 'next/server';

import {
  adminDb,
} from '@/lib/firebase/admin';

import {
  requireSuperAdmin,
} from '@/lib/api/admin-auth';

// ============================================================
// TYPES
// ============================================================

type RouteContext = {
  params: Promise<{
    facilityId: string;
    specialityId: string;
  }>;
};

// ============================================================
// COLLECTIONS
// ============================================================

const FACILITIES_COLLECTION =
  'healthcare_facilities';

const SPECIALITIES_COLLECTION =
  'specialities';

// ============================================================
// ERROR RESPONSE
// ============================================================

function errorResponse(
  message: string,
  status = 500,
) {
  return NextResponse.json(
    {
      success: false,
      message,
    },
    {
      status,
    },
  );
}

// ============================================================
// DELETE
// ============================================================

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(
      request,
    );

    const {
      facilityId,
      specialityId,
    } = await context.params;

    if (
      !facilityId ||
      !specialityId
    ) {
      return errorResponse(
        'Facility ID and speciality ID are required.',
        400,
      );
    }

    const reference =
      adminDb
        .collection(
          FACILITIES_COLLECTION,
        )
        .doc(facilityId)
        .collection(
          SPECIALITIES_COLLECTION,
        )
        .doc(specialityId);

    const snapshot =
      await reference.get();

    if (
      !snapshot.exists
    ) {
      return errorResponse(
        'Facility speciality not found.',
        404,
      );
    }

    await reference.delete();

    return NextResponse.json({
      success: true,

      data: null,

      message:
        'Speciality removed successfully.',
    });
  } catch (error) {
    console.error(
      'DELETE facility speciality error:',
      error,
    );

    return errorResponse(
      error instanceof Error
        ? error.message
        : 'Unable to remove speciality.',
    );
  }
}

// ============================================================
// PUT
// ============================================================

export async function PUT(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(
      request,
    );

    const {
      facilityId,
      specialityId,
    } = await context.params;

    if (
      !facilityId ||
      !specialityId
    ) {
      return errorResponse(
        'Facility ID and speciality ID are required.',
        400,
      );
    }

    const body =
      (await request.json()) as {
        isActive?: boolean;
      };

    const reference =
      adminDb
        .collection(
          FACILITIES_COLLECTION,
        )
        .doc(facilityId)
        .collection(
          SPECIALITIES_COLLECTION,
        )
        .doc(specialityId);

    const snapshot =
      await reference.get();

    if (
      !snapshot.exists
    ) {
      return errorResponse(
        'Facility speciality not found.',
        404,
      );
    }

    const updateData: {
      updatedAt: Date;
      isActive?: boolean;
    } = {
      updatedAt:
        new Date(),
    };

    if (
      typeof body.isActive ===
      'boolean'
    ) {
      updateData.isActive =
        body.isActive;
    }

    await reference.update(
      updateData,
    );

    const updated =
      await reference.get();

    return NextResponse.json({
      success: true,

      data: {
        id: updated.id,

        facilityId,

        ...updated.data(),
      },

      message:
        'Facility speciality updated successfully.',
    });
  } catch (error) {
    console.error(
      'PUT facility speciality error:',
      error,
    );

    return errorResponse(
      error instanceof Error
        ? error.message
        : 'Unable to update facility speciality.',
    );
  }
}