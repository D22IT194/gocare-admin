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

// ============================================================
// FIRESTORE COLLECTIONS
// ============================================================

const FACILITIES_COLLECTION =
  'healthcare_facilities';

const DEPARTMENTS_COLLECTION =
  'departments';

// ============================================================
// TYPES
// ============================================================

type RouteContext = {
  params: Promise<{
    facilityId: string;
  }>;
};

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
      data: null,
      message,
    },
    {
      status,
    },
  );
}

// ============================================================
// SERIALIZE TIMESTAMP
// ============================================================

function serializeTimestamp(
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

  if (typeof value === 'string') {
    return value;
  }

  return null;
}

// ============================================================
// SERIALIZE DEPARTMENT
// ============================================================

function serializeDepartment(
  doc: FirebaseFirestore.QueryDocumentSnapshot,
  facilityId: string,
) {
  const data =
    doc.data();

  const doctorIds =
    Array.isArray(
      data.doctorIds,
    )
      ? data.doctorIds
      : [];

  return {
    id: doc.id,

    facilityId,

    name:
      data.name ?? '',

    description:
      data.description ?? '',

    doctorIds,

    doctorCount:
      Number(
        data.doctorCount ??
          doctorIds.length,
      ),

    isActive:
      data.isActive !== false,

    createdAt:
      serializeTimestamp(
        data.createdAt,
      ),

    updatedAt:
      serializeTimestamp(
        data.updatedAt,
      ),
  };
}

// ============================================================
// GET DEPARTMENTS
// ============================================================

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await verifySuperAdmin(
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

    const snapshot =
      await facilityRef
        .collection(
          DEPARTMENTS_COLLECTION,
        )
        .get();

    const departments =
      snapshot.docs.map(
        (doc) =>
          serializeDepartment(
            doc,
            facilityId,
          ),
      );

    return NextResponse.json({
      success: true,

      data: departments,
    });
  } catch (error) {
    console.error(
      'GET facility departments error:',
      error,
    );

    return errorResponse(
      'Unable to load departments.',
    );
  }
}

// ============================================================
// POST / CREATE DEPARTMENT
// ============================================================

export async function POST(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await verifySuperAdmin(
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
      (await request.json()) as {
        name?: unknown;
        description?: unknown;
        doctorIds?: unknown;
        isActive?: unknown;
      };

    const name =
      String(
        body.name ?? '',
      ).trim();

    if (!name) {
      return errorResponse(
        'Department name is required.',
        400,
      );
    }

    const description =
      String(
        body.description ?? '',
      ).trim();

    const doctorIds =
      Array.isArray(
        body.doctorIds,
      )
        ? body.doctorIds.filter(
            (
              id,
            ): id is string =>
              typeof id ===
              'string' &&
              id.trim().length >
                0,
          )
        : [];

    const isActive =
      typeof body.isActive ===
      'boolean'
        ? body.isActive
        : true;

    // --------------------------------------------------------
    // FACILITY
    // --------------------------------------------------------

    const facilityRef =
      adminDb
        .collection(
          FACILITIES_COLLECTION,
        )
        .doc(facilityId);

    console.log(
      '[CREATE DEPARTMENT] Facility path:',
      `${FACILITIES_COLLECTION}/${facilityId}`,
    );

    const facilitySnapshot =
      await facilityRef.get();

    console.log(
      '[CREATE DEPARTMENT] Facility exists:',
      facilitySnapshot.exists,
    );

    if (
      !facilitySnapshot.exists
    ) {
      return errorResponse(
        'Healthcare facility not found.',
        404,
      );
    }

    // --------------------------------------------------------
    // CHECK DUPLICATE DEPARTMENT
    // --------------------------------------------------------

    const existing =
      await facilityRef
        .collection(
          DEPARTMENTS_COLLECTION,
        )
        .where(
          'name',
          '==',
          name,
        )
        .limit(1)
        .get();

    if (
      !existing.empty
    ) {
      return errorResponse(
        'A department with this name already exists.',
        409,
      );
    }

    // --------------------------------------------------------
    // CREATE DEPARTMENT
    // --------------------------------------------------------

    const departmentRef =
      facilityRef
        .collection(
          DEPARTMENTS_COLLECTION,
        )
        .doc();

    const now =
      FieldValue.serverTimestamp();

    const departmentData = {
      name,

      description,

      doctorIds,

      doctorCount:
        doctorIds.length,

      isActive,

      createdAt:
        now,

      updatedAt:
        now,
    };

    console.log(
      '[CREATE DEPARTMENT] Department path:',
      `${FACILITIES_COLLECTION}/${facilityId}/${DEPARTMENTS_COLLECTION}/${departmentRef.id}`,
    );

    await departmentRef.set(
      departmentData,
    );

    // --------------------------------------------------------
    // UPDATE FACILITY COUNT
    // --------------------------------------------------------

    await facilityRef.update({
      departmentIds: FieldValue.arrayUnion(departmentRef.id),
      updatedAt: FieldValue.serverTimestamp(),
    });

    await syncHealthcareFacilityCounts(facilityRef);

    // --------------------------------------------------------
    // READ CREATED DEPARTMENT
    // --------------------------------------------------------

    const created =
      await departmentRef.get();

    const createdData =
      created.data() ?? {};

    const createdDoctorIds =
      Array.isArray(
        createdData.doctorIds,
      )
        ? createdData.doctorIds
        : [];

    return NextResponse.json(
      {
        success: true,

        data: {
          id:
            created.id,

          facilityId,

          name:
            createdData.name ??
            name,

          description:
            createdData.description ??
            description,

          doctorIds:
            createdDoctorIds,

          doctorCount:
            Number(
              createdData.doctorCount ??
                createdDoctorIds.length,
            ),

          isActive:
            createdData.isActive !==
            false,

          createdAt:
            serializeTimestamp(
              createdData.createdAt,
            ),

          updatedAt:
            serializeTimestamp(
              createdData.updatedAt,
            ),
        },

        message:
          'Department created successfully.',
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      'POST facility department error:',
      error,
    );

    // IMPORTANT:
    // Return actual error during development.
    const message =
      error instanceof Error
        ? error.message
        : String(error);

    return errorResponse(
      `Unable to create department: ${message}`,
      500,
    );
  }
}