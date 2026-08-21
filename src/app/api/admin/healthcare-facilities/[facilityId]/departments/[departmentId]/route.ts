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
    departmentId: string;
  }>;
};

type DepartmentUpdateInput = {
  name?: string;
  description?: string;
  doctorIds?: string[];
  isActive?: boolean;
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
  snapshot: FirebaseFirestore.DocumentSnapshot,
  facilityId: string,
) {
  const data =
    snapshot.data() ?? {};

  const doctorIds =
    Array.isArray(
      data.doctorIds,
    )
      ? data.doctorIds
      : [];

  return {
    id: snapshot.id,

    facilityId,

    name:
      data.name ?? '',

    description:
      data.description ?? '',

    doctorIds,

    doctorCount:
      doctorIds.length,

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
// GET SINGLE DEPARTMENT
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
      departmentId,
    } = await context.params;

    if (
      !facilityId ||
      !departmentId
    ) {
      return errorResponse(
        'Facility ID and department ID are required.',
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
    // DEPARTMENT
    // --------------------------------------------------------

    const departmentRef =
      facilityRef
        .collection(
          DEPARTMENTS_COLLECTION,
        )
        .doc(departmentId);

    const snapshot =
      await departmentRef.get();

    if (!snapshot.exists) {
      return errorResponse(
        'Department not found.',
        404,
      );
    }

    return NextResponse.json({
      success: true,

      data:
        serializeDepartment(
          snapshot,
          facilityId,
        ),
    });
  } catch (error) {
    console.error(
      'GET facility department error:',
      error,
    );

    return errorResponse(
      'Unable to load department.',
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
    await verifySuperAdmin(
      request,
    );

    const {
      facilityId,
      departmentId,
    } = await context.params;

    if (
      !facilityId ||
      !departmentId
    ) {
      return errorResponse(
        'Facility ID and department ID are required.',
        400,
      );
    }

    const body =
      (await request.json()) as DepartmentUpdateInput;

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
    // DEPARTMENT
    // --------------------------------------------------------

    const departmentRef =
      facilityRef
        .collection(
          DEPARTMENTS_COLLECTION,
        )
        .doc(departmentId);

    const existing =
      await departmentRef.get();

    if (!existing.exists) {
      return errorResponse(
        'Department not found.',
        404,
      );
    }

    // --------------------------------------------------------
    // UPDATE DATA
    // --------------------------------------------------------

    const updateData: Record<
      string,
      unknown
    > = {
      updatedAt:
        FieldValue.serverTimestamp(),
    };

    if (
      body.name !==
      undefined
    ) {
      const name =
        String(
          body.name,
        ).trim();

      if (!name) {
        return errorResponse(
          'Department name cannot be empty.',
          400,
        );
      }

      updateData.name =
        name;
    }

    if (
      body.description !==
      undefined
    ) {
      updateData.description =
        String(
          body.description,
        ).trim();
    }

    if (
      body.doctorIds !==
      undefined
    ) {
      const doctorIds =
        Array.isArray(
          body.doctorIds,
        )
          ? body.doctorIds
          : [];

      updateData.doctorIds =
        doctorIds;

      updateData.doctorCount =
        doctorIds.length;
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

    await departmentRef.update(
      updateData,
    );

    // --------------------------------------------------------
    // RETURN UPDATED
    // --------------------------------------------------------

    const updated =
      await departmentRef.get();

    return NextResponse.json({
      success: true,

      data:
        serializeDepartment(
          updated,
          facilityId,
        ),

      message:
        'Department updated successfully.',
    });
  } catch (error) {
    console.error(
      'PATCH facility department error:',
      error,
    );

    return errorResponse(
      'Unable to update department.',
    );
  }
}

// ============================================================
// DELETE / DEACTIVATE
// ============================================================

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await verifySuperAdmin(
      request,
    );

    const {
      facilityId,
      departmentId,
    } = await context.params;

    if (
      !facilityId ||
      !departmentId
    ) {
      return errorResponse(
        'Facility ID and department ID are required.',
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
    // DEPARTMENT
    // --------------------------------------------------------

    const departmentRef =
      facilityRef
        .collection(
          DEPARTMENTS_COLLECTION,
        )
        .doc(departmentId);

    const existing =
      await departmentRef.get();

    if (!existing.exists) {
      return errorResponse(
        'Department not found.',
        404,
      );
    }

    const data =
      existing.data();

    // --------------------------------------------------------
    // ALREADY INACTIVE
    // --------------------------------------------------------

    if (
      data?.isActive ===
      false
    ) {
      return NextResponse.json({
        success: true,

        data: null,

        message:
          'Department already inactive.',
      });
    }

    // --------------------------------------------------------
    // DEACTIVATE
    // --------------------------------------------------------

    await departmentRef.update({
      isActive: false,

      updatedAt:
        FieldValue.serverTimestamp(),
    });

    await syncHealthcareFacilityCounts(facilityRef);

    return NextResponse.json({
      success: true,

      data: null,

      message:
        'Department deactivated successfully.',
    });
  } catch (error) {
    console.error(
      'DELETE facility department error:',
      error,
    );

    return errorResponse(
      'Unable to deactivate department.',
    );
  }
}