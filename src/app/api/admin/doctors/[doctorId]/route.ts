import { NextRequest, NextResponse } from 'next/server';

import { requireSuperAdmin } from '@/lib/api/admin-auth';

import { adminDb } from '@/lib/firebase/admin';

import { syncDoctorFacilityAssignments } from '@/lib/firebase/doctor-facility-links';

// ============================================================
// TYPES
// ============================================================

type RouteContext = {
  params: Promise<{
    doctorId: string;
  }>;
};

// ============================================================
// SERIALIZER
// ============================================================

function serializeFirestoreData(
  value: unknown,
): unknown {
  if (
    value === null ||
    value === undefined
  ) {
    return value;
  }

  if (value instanceof Date) {
    return value.toISOString();
  }

  if (
    typeof value === 'object' &&
    value !== null
  ) {
    const object =
      value as Record<string, unknown>;

    if (
      typeof object.toDate === 'function'
    ) {
      return (
        object.toDate() as Date
      ).toISOString();
    }

    if (
      '_seconds' in object &&
      '_nanoseconds' in object
    ) {
      return new Date(
        Number(object._seconds) *
          1000 +
          Math.floor(
            Number(
              object._nanoseconds ?? 0,
            ) / 1_000_000,
          ),
      ).toISOString();
    }

    if (Array.isArray(value)) {
      return value.map(
        serializeFirestoreData,
      );
    }

    return Object.fromEntries(
      Object.entries(object).map(
        ([key, item]) => [
          key,
          serializeFirestoreData(item),
        ],
      ),
    );
  }

  return value;
}

// ============================================================
// GET SINGLE DOCTOR
// ============================================================

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const { doctorId } =
      await context.params;

    if (!doctorId) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Doctor ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    const snapshot =
      await adminDb
        .collection('doctors')
        .doc(doctorId)
        .get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Doctor not found.',
        },
        {
          status: 404,
        },
      );
    }

    const data =
      serializeFirestoreData(
        snapshot.data(),
      ) as Record<string, unknown>;

    const facilityIds = Array.isArray(data.facilityIds)
      ? data.facilityIds.map((item) => String(item).trim()).filter(Boolean)
      : [];

    const facilities = await Promise.all(
      facilityIds.map(async (facilityId) => {
        const facilitySnapshot = await adminDb
          .collection('healthcare_facilities')
          .doc(facilityId)
          .get();

        if (!facilitySnapshot.exists) {
          return {
            id: facilityId,
            name: 'Facility unavailable',
            city: '',
            type: '',
            typeName: '',
          };
        }

        const facility = facilitySnapshot.data() ?? {};

        return {
          id: facilitySnapshot.id,
          name:
            typeof facility.name === 'string' && facility.name.trim()
              ? facility.name
              : 'Unnamed facility',
          city:
            typeof facility.city === 'string' ? facility.city : '',
          type:
            typeof facility.type === 'string' ? facility.type : '',
          typeName:
            typeof facility.typeName === 'string' ? facility.typeName : '',
        };
      }),
    );

    return NextResponse.json({
      success: true,

      data: {
        id: snapshot.id,
        ...data,
        facilityIds,
        facilities,
      },

      message:
        'Doctor loaded successfully.',
    });
  } catch (error) {
    console.error(
      'Admin doctor GET error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to load doctor.',
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// UPDATE DOCTOR
// ============================================================

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const { doctorId } =
      await context.params;

    if (!doctorId) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Doctor ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    const docRef =
      adminDb
        .collection('doctors')
        .doc(doctorId);

    const snapshot =
      await docRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Doctor not found.',
        },
        {
          status: 404,
        },
      );
    }

    const body =
      (await request.json()) as Record<
        string,
        unknown
      >;

    // ========================================================
    // REMOVE UNSAFE / READ-ONLY FIELDS
    // ========================================================

    delete body.id;
    delete body.rating;
    delete body.reviewCount;
    delete body.createdAt;
    delete body.updatedAt;

    // ========================================================
    // NORMALIZE OPTIONAL FIELDS
    // ========================================================

    if (
      typeof body.name ===
      'string'
    ) {
      body.name =
        body.name.trim();
    }

    if (
      typeof body.specialityId ===
      'string'
    ) {
      body.specialityId =
        body.specialityId.trim();
    }

    if (
      typeof body.specialityName ===
      'string'
    ) {
      body.specialityName =
        body.specialityName.trim();
    }

    if (
      typeof body.qualification ===
      'string'
    ) {
      body.qualification =
        body.qualification.trim();
    }

    if (
      typeof body.about ===
      'string'
    ) {
      body.about =
        body.about.trim();
    }

    if (
      typeof body.phone ===
      'string'
    ) {
      body.phone =
        body.phone.trim();
    }

    if (
      typeof body.clinicName ===
      'string'
    ) {
      body.clinicName =
        body.clinicName.trim();
    }

    if (
      typeof body.clinicAddress ===
      'string'
    ) {
      body.clinicAddress =
        body.clinicAddress.trim();
    }

    if (
      typeof body.profileImageUrl ===
      'string'
    ) {
      body.profileImageUrl =
        body.profileImageUrl.trim();
    }

    // ========================================================
    // NUMBERS
    // ========================================================

    const numericFields = [
      'experienceYears',
      'latitude',
      'longitude',
      'consultationFee',
    ];

    for (
      const field of numericFields
    ) {
      if (
        field in body
      ) {
        const value =
          Number(
            body[field],
          );

        if (
          !Number.isFinite(
            value,
          )
        ) {
          return NextResponse.json(
            {
              success: false,
              message:
                `${field} must be a valid number.`,
            },
            {
              status: 400,
            },
          );
        }

        body[field] =
          value;
      }
    }

    // ========================================================
    // FACILITIES
    // ========================================================

    if (
      'facilityIds' in body
    ) {
      if (
        !Array.isArray(
          body.facilityIds,
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              'facilityIds must be an array.',
          },
          {
            status: 400,
          },
        );
      }

      body.facilityIds =
        body.facilityIds.map(
          (item) =>
            String(item),
        );
    }

    // ========================================================
    // BOOLEAN FIELDS
    // ========================================================

    const booleanFields = [
      'isVerified',
      'isFeatured',
      'isSponsored',
      'isActive',
    ];

    for (
      const field of booleanFields
    ) {
      if (
        field in body &&
        typeof body[field] !==
          'boolean'
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              `${field} must be a boolean.`,
          },
          {
            status: 400,
          },
        );
      }
    }

    if (
      'publishedAt' in body
    ) {
      body.publishedAt =
        body.publishedAt
          ? new Date(
              String(
                body.publishedAt,
              ),
            )
          : null;
    }

    // ========================================================
    // UPDATE
    // ========================================================

    await docRef.update({
      ...body,

      updatedAt:
        new Date(),
    });

    if (Array.isArray(body.facilityIds)) {
      try {
        await syncDoctorFacilityAssignments(
          doctorId,
          body.facilityIds as string[],
          snapshot.data()?.facilityIds,
        );
      } catch (error) {
        console.error(
          'Unable to sync doctor facility assignments:',
          error,
        );
      }
    }

    // ========================================================
    // RETURN UPDATED DATA
    // ========================================================

    const updatedSnapshot =
      await docRef.get();

    const data =
      serializeFirestoreData(
        updatedSnapshot.data(),
      );

    return NextResponse.json({
      success: true,

      data: {
        id:
          updatedSnapshot.id,

        ...(data as Record<
          string,
          unknown
        >),
      },

      message:
        'Doctor updated successfully.',
    });
  } catch (error) {
    console.error(
      'Admin doctor PATCH error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to update doctor.',
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// DELETE / DEACTIVATE DOCTOR
// ============================================================

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const { doctorId } =
      await context.params;

    if (!doctorId) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Doctor ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    const docRef =
      adminDb
        .collection('doctors')
        .doc(doctorId);

    const snapshot =
      await docRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Doctor not found.',
        },
        {
          status: 404,
        },
      );
    }

    await syncDoctorFacilityAssignments(
      doctorId,
      [],
      snapshot.data()?.facilityIds,
    );

    await docRef.delete();

    return NextResponse.json({
      success: true,

      message:
        'Doctor deleted successfully.',
    });
  } catch (error) {
    console.error(
      'Admin doctor DELETE error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to delete doctor.',
      },
      {
        status: 500,
      },
    );
  }
}