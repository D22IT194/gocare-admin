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
  }>;
};

type FacilitySpecialityData = {
  specialityId: string;
  isActive?: boolean;
};

// ============================================================
// COLLECTIONS
// ============================================================

const FACILITIES_COLLECTION =
  'healthcare_facilities';

const SPECIALITIES_COLLECTION =
  'specialities';

const GLOBAL_SPECIALITIES_COLLECTION =
  'doctorSpecialities';

// ============================================================
// SERIALIZER
// ============================================================

function serializeTimestamp(
  value: unknown,
): string | undefined {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (
      value as {
        toDate?: unknown;
      }
    ).toDate === 'function'
  ) {
    return (
      value as {
        toDate: () => Date;
      }
    )
      .toDate()
      .toISOString();
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (
    typeof value === 'string'
  ) {
    return value;
  }

  return undefined;
}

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
// GET
// ============================================================

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(
      request,
    );

    const {
      facilityId,
    } = await context.params;

    if (!facilityId) {
      return errorResponse(
        'Facility ID is required.',
        400,
      );
    }

    // --------------------------------------------------------
    // FACILITY
    // --------------------------------------------------------

    const facilityRef =
      adminDb
        .collection(
          FACILITIES_COLLECTION,
        )
        .doc(facilityId);

    const facilitySnapshot =
      await facilityRef.get();

    if (
      !facilitySnapshot.exists
    ) {
      return errorResponse(
        'Healthcare facility not found.',
        404,
      );
    }

    // --------------------------------------------------------
    // FACILITY SPECIALITIES
    // --------------------------------------------------------

    const snapshot =
      await facilityRef
        .collection(
          SPECIALITIES_COLLECTION,
        )
        .orderBy(
          'createdAt',
          'desc',
        )
        .get();

    const data =
      snapshot.docs.map(
        (doc) => {
          const item =
            doc.data();

          const doctorIds =
            Array.isArray(
              item.doctorIds,
            )
              ? item.doctorIds
              : [];

          return {
            id: doc.id,

            facilityId,

            specialityId:
              item.specialityId ??
              '',

            specialityName:
              item.specialityName ??
              item.name ??
              '',

            specialityDescription:
              item.specialityDescription ??
              item.description ??
              '',

            doctorIds,

            doctorCount:
              doctorIds.length,

            isActive:
              item.isActive !==
              false,

            createdAt:
              serializeTimestamp(
                item.createdAt,
              ),

            updatedAt:
              serializeTimestamp(
                item.updatedAt,
              ),
          };
        },
      );

    return NextResponse.json({
      success: true,

      data,
    });
  } catch (error) {
    console.error(
      'GET facility specialities error:',
      error,
    );

    return errorResponse(
      error instanceof Error
        ? error.message
        : 'Unable to load facility specialities.',
    );
  }
}

// ============================================================
// POST
// ============================================================

export async function POST(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(
      request,
    );

    const {
      facilityId,
    } = await context.params;

    if (!facilityId) {
      return errorResponse(
        'Facility ID is required.',
        400,
      );
    }

    // --------------------------------------------------------
    // BODY
    // --------------------------------------------------------

    const body =
      (await request.json()) as FacilitySpecialityData;

    const specialityId =
      body.specialityId?.trim();

    if (!specialityId) {
      return errorResponse(
        'Speciality ID is required.',
        400,
      );
    }

    // --------------------------------------------------------
    // FACILITY
    // --------------------------------------------------------

    const facilityRef =
      adminDb
        .collection(
          FACILITIES_COLLECTION,
        )
        .doc(facilityId);

    const facilitySnapshot =
      await facilityRef.get();

    if (
      !facilitySnapshot.exists
    ) {
      return errorResponse(
        'Healthcare facility not found.',
        404,
      );
    }

    // --------------------------------------------------------
    // GLOBAL SPECIALITY
    // --------------------------------------------------------

    const specialityRef =
      adminDb
        .collection(
          GLOBAL_SPECIALITIES_COLLECTION,
        )
        .doc(specialityId);

    const specialitySnapshot =
      await specialityRef.get();

    if (
      !specialitySnapshot.exists
    ) {
      return errorResponse(
        'Doctor speciality not found.',
        404,
      );
    }

    const specialityData =
      specialitySnapshot.data();

    // --------------------------------------------------------
    // DUPLICATE CHECK
    // --------------------------------------------------------

    const existing =
      await facilityRef
        .collection(
          SPECIALITIES_COLLECTION,
        )
        .where(
          'specialityId',
          '==',
          specialityId,
        )
        .limit(1)
        .get();

    if (
      !existing.empty
    ) {
      return errorResponse(
        'This speciality is already assigned to the facility.',
        409,
      );
    }

    // --------------------------------------------------------
    // CREATE ASSIGNMENT
    // --------------------------------------------------------

    const now =
      new Date();

    const specialityName =
      specialityData?.name ??
      specialityData?.title ??
      '';

    const specialityDescription =
      specialityData?.description ??
      '';

    const document =
      await facilityRef
        .collection(
          SPECIALITIES_COLLECTION,
        )
        .add({
          specialityId,

          specialityName,

          specialityDescription,

          doctorIds: [],

          doctorCount: 0,

          isActive:
            body.isActive !==
            false,

          createdAt:
            now,

          updatedAt:
            now,
        });

    return NextResponse.json(
      {
        success: true,

        data: {
          id: document.id,

          facilityId,

          specialityId,

          specialityName,

          specialityDescription,

          doctorIds: [],

          doctorCount: 0,

          isActive:
            body.isActive !==
            false,

          createdAt:
            now.toISOString(),

          updatedAt:
            now.toISOString(),
        },

        message:
          'Speciality assigned successfully.',
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      'POST facility speciality error:',
      error,
    );

    return errorResponse(
      error instanceof Error
        ? error.message
        : 'Unable to assign speciality.',
    );
  }
}