import {
  NextRequest,
  NextResponse,
} from 'next/server';

import {
  FieldValue,
} from 'firebase-admin/firestore';

import {
  adminDb,
} from '@/lib/firebase/admin/firestore';

import {
  verifySuperAdmin,
} from '@/lib/auth/verify-super-admin';

import {
  syncHealthcareFacilityCounts,
} from '@/lib/firebase/healthcare-facility-counts';

type RouteContext = {
  params: Promise<{
    facilityId: string;
    assignmentId: string;
  }>;
};

const FACILITIES_COLLECTION =
  'healthcare_facilities';

function errorResponse(
  message: string,
  status = 500,
) {
  return NextResponse.json(
    {
      success: false,
      data: null,
      message,
    },
    {
      status,
    },
  );
}

function serializeDate(
  value: unknown,
): string | null {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (
      value as {
        toDate?: unknown;
      }
    ).toDate ===
      'function'
  ) {
    return (
      value as {
        toDate: () => Date;
      }
    )
      .toDate()
      .toISOString();
  }

  if (
    value instanceof Date
  ) {
    return value.toISOString();
  }

  if (
    typeof value === 'string'
  ) {
    return value;
  }

  return null;
}

// ============================================================
// GET
// ============================================================

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await verifySuperAdmin(request);

    const {
      facilityId,
      assignmentId,
    } = await context.params;

    const reference =
      adminDb
        .collection(
          FACILITIES_COLLECTION,
        )
        .doc(facilityId)
        .collection('doctors')
        .doc(assignmentId);

    const snapshot =
      await reference.get();

    if (!snapshot.exists) {
      return errorResponse(
        'Doctor assignment not found.',
        404,
      );
    }

    const data =
      snapshot.data() ?? {};

    return NextResponse.json({
      success: true,

      data: {
        assignmentId:
          snapshot.id,

        facilityId,

        doctorId:
          data.doctorId ?? '',

        doctorName:
          data.doctorName ?? '',

        doctorImageUrl:
          data.doctorImageUrl ??
          data.profileImageUrl ??
          '',

        specialityId:
          data.specialityId ??
          '',

        specialityName:
          data.specialityName ??
          '',

        qualification:
          data.qualification ??
          '',

        experienceYears:
          Number(
            data.experienceYears ??
              0,
          ),

        departmentId:
          data.departmentId ??
          null,

        departmentName:
          data.departmentName ??
          null,

        displayOrder:
          Number(
            data.displayOrder ??
              0,
          ),

        isActive:
          data.isActive !== false,

        isFeatured:
          data.isFeatured === true,

        isSponsored:
          data.isSponsored === true,

        promotionLabel:
          data.promotionLabel ??
          null,

        promotionStartDate:
          data.promotionStartDate ??
          null,

        promotionEndDate:
          data.promotionEndDate ??
          null,

        createdAt:
          serializeDate(
            data.createdAt,
          ),

        updatedAt:
          serializeDate(
            data.updatedAt,
          ),
      },
    });
  } catch (error) {
    console.error(
      'GET facility doctor error:',
      error,
    );

    return errorResponse(
      'Unable to load doctor assignment.',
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
    await verifySuperAdmin(request);

    const {
      facilityId,
      assignmentId,
    } = await context.params;

    const body =
      (await request.json()) as {
        specialityId?: string | null;
        departmentId?: string | null;
        displayOrder?: number;
        isActive?: boolean;
        isFeatured?: boolean;
        isSponsored?: boolean;
        promotionLabel?: string | null;
        promotionStartDate?: string | null;
        promotionEndDate?: string | null;
      };

    const facilityRef =
      adminDb
        .collection(
          FACILITIES_COLLECTION,
        )
        .doc(facilityId);

    const reference =
      facilityRef
        .collection('doctors')
        .doc(assignmentId);

    const snapshot =
      await reference.get();

    if (!snapshot.exists) {
      return errorResponse(
        'Doctor assignment not found.',
        404,
      );
    }

    const updateData:
      Record<
        string,
        unknown
      > = {
        updatedAt:
          new Date(),
      };

    // ----------------------------------------------------------
    // SPECIALITY
    // ----------------------------------------------------------

    if (
      body.specialityId !==
      undefined
    ) {
      updateData.specialityId =
        body.specialityId;

      if (
        body.specialityId
      ) {
        const speciality =
          await adminDb
            .collection(
              'doctorSpecialities',
            )
            .doc(
              body.specialityId,
            )
            .get();

        if (speciality.exists) {
          const data =
            speciality.data();

          updateData.specialityName =
            data?.name ??
            data?.title ??
            '';
        }
      } else {
        updateData.specialityName =
          '';
      }
    }

    // ----------------------------------------------------------
    // DEPARTMENT
    // ----------------------------------------------------------

    if (
      body.departmentId !==
      undefined
    ) {
      updateData.departmentId =
        body.departmentId;

      if (
        body.departmentId
      ) {
        const department =
          await facilityRef
            .collection(
              'departments',
            )
            .doc(
              body.departmentId,
            )
            .get();

        if (department.exists) {
          updateData.departmentName =
            department.data()
              ?.name ??
            '';
        }
      } else {
        updateData.departmentName =
          null;
      }
    }

    // ----------------------------------------------------------
    // OTHER FIELDS
    // ----------------------------------------------------------

    if (
      body.displayOrder !==
      undefined
    ) {
      updateData.displayOrder =
        Number(
          body.displayOrder,
        );
    }

    if (
      body.isActive !==
      undefined
    ) {
      updateData.isActive =
        Boolean(
          body.isActive,
        );
    }

    if (
      body.isFeatured !==
      undefined
    ) {
      updateData.isFeatured =
        Boolean(
          body.isFeatured,
        );
    }

    if (
      body.isSponsored !==
      undefined
    ) {
      updateData.isSponsored =
        Boolean(
          body.isSponsored,
        );
    }

    if (
      body.promotionLabel !==
      undefined
    ) {
      updateData.promotionLabel =
        body.promotionLabel;
    }

    if (
      body.promotionStartDate !==
      undefined
    ) {
      updateData.promotionStartDate =
        body.promotionStartDate;
    }

    if (
      body.promotionEndDate !==
      undefined
    ) {
      updateData.promotionEndDate =
        body.promotionEndDate;
    }

    await reference.update(
      updateData,
    );

    const updated =
      await reference.get();

    const data =
      updated.data() ?? {};

    return NextResponse.json({
      success: true,

      data: {
        assignmentId:
          updated.id,

        facilityId,

        ...data,

        doctorImageUrl:
          data.doctorImageUrl ??
          data.profileImageUrl ??
          '',

        departmentId:
          data.departmentId ??
          null,

        departmentName:
          data.departmentName ??
          null,

        createdAt:
          serializeDate(
            data.createdAt,
          ),

        updatedAt:
          serializeDate(
            data.updatedAt,
          ),
      },

      message:
        'Facility doctor assignment updated successfully.',
    });
  } catch (error) {
    console.error(
      'PATCH facility doctor error:',
      error,
    );

    return errorResponse(
      'Unable to update doctor assignment.',
    );
  }
}

// ============================================================
// DELETE
// ============================================================

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await verifySuperAdmin(request);

    const {
      facilityId,
      assignmentId,
    } = await context.params;

    const reference =
      adminDb
        .collection(
          FACILITIES_COLLECTION,
        )
        .doc(facilityId)
        .collection('doctors')
        .doc(assignmentId);

    const snapshot =
      await reference.get();

    if (!snapshot.exists) {
      return errorResponse(
        'Doctor assignment not found.',
        404,
      );
    }

    const assignment =
      snapshot.data() ?? {};

    const doctorId =
      String(assignment.doctorId ?? '');

    const departmentId =
      typeof assignment.departmentId === 'string'
        ? assignment.departmentId
        : null;

    await reference.delete();

    const facilityRef =
      adminDb
        .collection(
          FACILITIES_COLLECTION,
        )
        .doc(facilityId);

    await facilityRef.update({
      ...(doctorId
        ? { doctorIds: FieldValue.arrayRemove(doctorId) }
        : {}),
      updatedAt: FieldValue.serverTimestamp(),
    });

    if (departmentId && doctorId) {
      await facilityRef
        .collection('departments')
        .doc(departmentId)
        .update({
          doctorIds: FieldValue.arrayRemove(doctorId),
          doctorCount: FieldValue.increment(-1),
          updatedAt: FieldValue.serverTimestamp(),
        })
        .catch(() => undefined);
    }

    if (doctorId) {
      await adminDb
        .collection('doctors')
        .doc(doctorId)
        .update({
          facilityIds: FieldValue.arrayRemove(facilityId),
          updatedAt: FieldValue.serverTimestamp(),
        })
        .catch(() => undefined);
    }

    await syncHealthcareFacilityCounts(facilityRef);

    return NextResponse.json({
      success: true,

      data: null,

      message:
        'Doctor removed from facility successfully.',
    });
  } catch (error) {
    console.error(
      'DELETE facility doctor error:',
      error,
    );

    return errorResponse(
      'Unable to remove doctor from facility.',
    );
  }
}