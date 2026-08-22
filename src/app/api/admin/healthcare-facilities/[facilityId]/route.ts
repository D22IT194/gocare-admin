import {
  NextRequest,
  NextResponse,
} from 'next/server';

import {
  FieldValue,
  Timestamp,
} from 'firebase-admin/firestore';

import {
  getAdminFirestore,
} from '@/lib/firebase/admin/firestore';

import {
  requireSuperAdmin,
} from '@/lib/api/admin-auth';

import {
  resolveFacilityType,
} from '@/lib/firebase/facility-types';

// ============================================================
// COLLECTION
// ============================================================

const COLLECTION =
  'healthcare_facilities';

// ============================================================
// PARAMS
// ============================================================

type RouteContext = {
  params: Promise<{
    facilityId: string;
  }>;
};

// ============================================================
// SERIALIZE
// ============================================================

function serializeFacility(
  id: string,
  data: FirebaseFirestore.DocumentData,
  departments: unknown[] = [],
  doctorCount?: number,
) {
  return {
    id,

    ...data,

    createdAt:
      data.createdAt instanceof Timestamp
        ? data.createdAt
            .toDate()
            .toISOString()
        : data.createdAt ?? null,

    updatedAt:
      data.updatedAt instanceof Timestamp
        ? data.updatedAt
            .toDate()
            .toISOString()
        : data.updatedAt ?? null,

    rating:
      Number(
        data.rating ?? 0,
      ),

    reviewCount:
      Number(
        data.reviewCount ?? 0,
      ),

    type:
      String(data.type ?? ''),

    typeId:
      String(data.typeId ?? ''),

    typeName:
      String(
        data.typeName ??
          data.type ??
          '',
      ),

    doctorCount:
      typeof doctorCount === 'number'
        ? doctorCount
        : Math.max(
            Number(data.doctorCount ?? 0),
            Array.isArray(data.doctorIds)
              ? data.doctorIds.length
              : 0,
          ),

    departmentCount: departments.length,

    specialities:
      Array.isArray(
        data.specialities,
      )
        ? data.specialities
        : [],

    doctorIds:
      Array.isArray(
        data.doctorIds,
      )
        ? data.doctorIds
        : [],

    departmentIds:
      Array.isArray(
        data.departmentIds,
      )
        ? data.departmentIds
        : [],

    departments,
  };
}

// ============================================================
// GET SINGLE FACILITY
// ============================================================

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    // ========================================================
    // AUTH
    // ========================================================

    await requireSuperAdmin(
      request,
    );

    // ========================================================
    // PARAM
    // ========================================================

    const {
      facilityId,
    } = await context.params;

    if (!facilityId) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Facility ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    // ========================================================
    // FIRESTORE
    // ========================================================

    const db =
      getAdminFirestore();

    const document =
      await db
        .collection(
          COLLECTION,
        )
        .doc(facilityId)
        .get();

    // ========================================================
    // NOT FOUND
    // ========================================================

    if (!document.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Healthcare facility not found.',
        },
        {
          status: 404,
        },
      );
    }

    // ========================================================
    // DATA
    // ========================================================

    const data =
      document.data();

    if (!data) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Healthcare facility data is unavailable.',
        },
        {
          status: 404,
        },
      );
    }

    const departmentSnapshot =
      await document.ref
        .collection(
          'departments',
        )
        .get();

    const departments =
      departmentSnapshot.docs.map(
        (doc) => {
          const department =
            doc.data();

          const doctorIds =
            Array.isArray(
              department.doctorIds,
            )
              ? department.doctorIds
              : [];

          return {
            id: doc.id,
            name:
              department.name ?? '',
            description:
              department.description ?? '',
            isActive:
              department.isActive !== false,
            doctorIds,
          };
        },
      );

    const doctorSnapshot =
      await document.ref
        .collection('doctors')
        .get();

    // ========================================================
    // RESPONSE
    // ========================================================

    return NextResponse.json({
      success: true,

      data:
        serializeFacility(
          document.id,
          data,
          departments,
          doctorSnapshot.size,
        ),

      message:
        'Healthcare facility loaded successfully.',
    });
  } catch (error) {
    console.error(
      'GET healthcare facility error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to load healthcare facility.',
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
    // ========================================================
    // AUTH
    // ========================================================

    await requireSuperAdmin(
      request,
    );

    // ========================================================
    // PARAM
    // ========================================================

    const {
      facilityId,
    } = await context.params;

    if (!facilityId) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Facility ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    // ========================================================
    // BODY
    // ========================================================

    const body =
      await request.json();

    if (
      !body ||
      typeof body !==
        'object'
    ) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Invalid request body.',
        },
        {
          status: 400,
        },
      );
    }

    // ========================================================
    // FIRESTORE
    // ========================================================

    const db =
      getAdminFirestore();

    const reference =
      db
        .collection(
          COLLECTION,
        )
        .doc(facilityId);

    const existing =
      await reference.get();

    if (!existing.exists) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Healthcare facility not found.',
        },
        {
          status: 404,
        },
      );
    }

    // ========================================================
    // UPDATE DATA
    // ========================================================

    const updateData:
      Record<
        string,
        unknown
      > = {};

    // ========================================================
    // STRING FIELDS
    // ========================================================

    const stringFields = [
      'name',
      'description',
      'phone',
      'email',
      'website',
      'address',
      'city',
      'logoUrl',
      'coverImageUrl',
    ];

    for (
      const field of
        stringFields
    ) {
      if (
        Object.prototype.hasOwnProperty.call(
          body,
          field,
        )
      ) {
        updateData[field] =
          String(
            body[field] ??
              '',
          ).trim();
      }
    }

    // ========================================================
    // TYPE
    // ========================================================

    if (
      Object.prototype.hasOwnProperty.call(
        body,
        'type',
      ) ||
      Object.prototype.hasOwnProperty.call(
        body,
        'typeId',
      )
    ) {
      try {
        const resolvedType =
          await resolveFacilityType(
            body,
          );

        updateData.type =
          resolvedType.type;

        updateData.typeId =
          resolvedType.typeId;

        updateData.typeName =
          resolvedType.typeName;
      } catch (error) {
        return NextResponse.json(
          {
            success: false,
            message:
              error instanceof Error
                ? error.message
                : 'Invalid healthcare facility type.',
          },
          {
            status: 400,
          },
        );
      }
    }

    // ========================================================
    // LOCATION
    // ========================================================

    if (
      Object.prototype.hasOwnProperty.call(
        body,
        'latitude',
      )
    ) {
      const latitude =
        Number(
          body.latitude,
        );

      if (
        !Number.isFinite(
          latitude,
        ) ||
        latitude < -90 ||
        latitude > 90
      ) {
        return NextResponse.json(
          {
            success: false,

            message:
              'Invalid latitude.',
          },
          {
            status: 400,
          },
        );
      }

      updateData.latitude =
        latitude;
    }

    if (
      Object.prototype.hasOwnProperty.call(
        body,
        'longitude',
      )
    ) {
      const longitude =
        Number(
          body.longitude,
        );

      if (
        !Number.isFinite(
          longitude,
        ) ||
        longitude < -180 ||
        longitude > 180
      ) {
        return NextResponse.json(
          {
            success: false,

            message:
              'Invalid longitude.',
          },
          {
            status: 400,
          },
        );
      }

      updateData.longitude =
        longitude;
    }

    // ========================================================
    // SPECIALITIES
    // ========================================================

    if (
      Object.prototype.hasOwnProperty.call(
        body,
        'specialities',
      )
    ) {
      if (
        !Array.isArray(
          body.specialities,
        )
      ) {
        return NextResponse.json(
          {
            success: false,

            message:
              'Specialities must be an array.',
          },
          {
            status: 400,
          },
        );
      }

      updateData.specialities =
        body.specialities
          .map(
            (item: unknown) =>
              String(
                item,
              ).trim(),
          )
          .filter(
            Boolean,
          );
    }

    // ========================================================
    // BOOLEAN FIELDS
    // ========================================================

    const booleanFields = [
      'isActive',
      'isVerified',
      'isFeatured',
      'isSponsored',
      'isEmergencyAvailable',
      'isOpen24Hours',
    ];

    for (
      const field of
        booleanFields
    ) {
      if (
        Object.prototype.hasOwnProperty.call(
          body,
          field,
        )
      ) {
        if (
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

        updateData[field] =
          body[field];
      }
    }

    if (
      Object.prototype.hasOwnProperty.call(
        body,
        'publishedAt',
      )
    ) {
      updateData.publishedAt =
        body.publishedAt
          ? Timestamp.fromDate(
              new Date(
                String(
                  body.publishedAt,
                ),
              ),
            )
          : null;
    }

    // ========================================================
    // TIMESTAMP
    // ========================================================

    updateData.updatedAt =
      Timestamp.now();

    // ========================================================
    // UPDATE
    // ========================================================

    await reference.update(
      updateData,
    );

    // ========================================================
    // GET UPDATED
    // ========================================================

    const updated =
      await reference.get();

    const updatedData =
      updated.data();

    // ========================================================
    // RESPONSE
    // ========================================================

    return NextResponse.json({
      success: true,

      data:
        serializeFacility(
          updated.id,
          updatedData!,
        ),

      message:
        'Healthcare facility updated successfully.',
    });
  } catch (error) {
    console.error(
      'PATCH healthcare facility error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to update healthcare facility.',
      },
      {
        status: 500,
      },
    );
  }
}

async function deleteSubcollection(
  reference: FirebaseFirestore.DocumentReference,
  collectionName: string,
) {
  const snapshot = await reference.collection(collectionName).get();

  if (snapshot.empty) {
    return;
  }

  const db = reference.firestore;
  const docs = snapshot.docs;

  for (let index = 0; index < docs.length; index += 400) {
    const batch = db.batch();
    const chunk = docs.slice(index, index + 400);

    for (const doc of chunk) {
      batch.delete(doc.ref);
    }

    await batch.commit();
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request);

    const { facilityId } = await context.params;

    if (!facilityId) {
      return NextResponse.json(
        {
          success: false,
          message: 'Facility ID is required.',
        },
        { status: 400 },
      );
    }

    const db = getAdminFirestore();
    const reference = db.collection(COLLECTION).doc(facilityId);
    const existing = await reference.get();

    if (!existing.exists) {
      return NextResponse.json(
        {
          success: false,
          message: 'Healthcare facility not found.',
        },
        { status: 404 },
      );
    }

    const assignments = await reference.collection('doctors').get();

    for (const assignment of assignments.docs) {
      const doctorId = String(assignment.data().doctorId ?? '').trim();

      if (!doctorId) {
        continue;
      }

      await db
        .collection('doctors')
        .doc(doctorId)
        .update({
          facilityIds: FieldValue.arrayRemove(facilityId),
          updatedAt: Timestamp.now(),
        })
        .catch(() => undefined);
    }

    await deleteSubcollection(reference, 'departments');
    await deleteSubcollection(reference, 'doctors');
    await deleteSubcollection(reference, 'specialities');
    await reference.delete();

    return NextResponse.json({
      success: true,
      message: 'Healthcare facility deleted successfully.',
    });
  } catch (error) {
    console.error('DELETE healthcare facility error:', error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to delete healthcare facility.',
      },
      { status: 500 },
    );
  }
}