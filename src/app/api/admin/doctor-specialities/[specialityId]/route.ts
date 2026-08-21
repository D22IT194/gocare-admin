import { NextRequest, NextResponse } from 'next/server';

import { requireSuperAdmin } from '@/lib/api/admin-auth';

import { adminDb } from '@/lib/firebase/admin';

// ============================================================
// TYPES
// ============================================================

type RouteContext = {
  params: Promise<{
    specialityId: string;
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
// GET SINGLE SPECIALITY
// ============================================================

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      specialityId,
    } = await context.params;

    if (!specialityId) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Speciality ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    const snapshot =
      await adminDb
        .collection(
          'doctorSpecialities',
        )
        .doc(specialityId)
        .get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Doctor speciality not found.',
        },
        {
          status: 404,
        },
      );
    }

    const data =
      serializeFirestoreData(
        snapshot.data(),
      );

    return NextResponse.json({
      success: true,

      data: {
        id: snapshot.id,

        ...(data as Record<
          string,
          unknown
        >),
      },

      message:
        'Doctor speciality loaded successfully.',
    });
  } catch (error) {
    console.error(
      'Doctor speciality GET error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to load doctor speciality.',
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// UPDATE SPECIALITY
// ============================================================

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      specialityId,
    } = await context.params;

    if (!specialityId) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Speciality ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    const docRef =
      adminDb
        .collection(
          'doctorSpecialities',
        )
        .doc(specialityId);

    const snapshot =
      await docRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Doctor speciality not found.',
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
    // NAME
    // ========================================================

    if (
      'name' in body
    ) {
      if (
        typeof body.name !==
        'string'
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              'Speciality name must be a string.',
          },
          {
            status: 400,
          },
        );
      }

      body.name =
        body.name.trim();

      if (!body.name) {
        return NextResponse.json(
          {
            success: false,
            message:
              'Speciality name is required.',
          },
          {
            status: 400,
          },
        );
      }

      // ------------------------------------------------------
      // DUPLICATE NAME
      // ------------------------------------------------------

      const duplicateSnapshot =
        await adminDb
          .collection(
            'doctorSpecialities',
          )
          .where(
            'name',
            '==',
            body.name,
          )
          .limit(10)
          .get();

      const duplicate =
        duplicateSnapshot.docs.find(
          (doc) =>
            doc.id !==
            specialityId,
        );

      if (duplicate) {
        return NextResponse.json(
          {
            success: false,
            message:
              'A speciality with this name already exists.',
          },
          {
            status: 409,
          },
        );
      }
    }

    // ========================================================
    // ICON
    // ========================================================

    if (
      'icon' in body
    ) {
      if (
        typeof body.icon !==
        'string'
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              'Icon must be a string.',
          },
          {
            status: 400,
          },
        );
      }

      body.icon =
        body.icon.trim();
    }

    // ========================================================
    // SORT ORDER
    // ========================================================

    if (
      'sortOrder' in body
    ) {
      const sortOrder =
        Number(
          body.sortOrder,
        );

      if (
        !Number.isInteger(
          sortOrder,
        ) ||
        sortOrder < 0
      ) {
        return NextResponse.json(
          {
            success: false,
            message:
              'Sort order must be a non-negative whole number.',
          },
          {
            status: 400,
          },
        );
      }

      body.sortOrder =
        sortOrder;
    }

    // ========================================================
    // ACTIVE
    // ========================================================

    if (
      'isActive' in body &&
      typeof body.isActive !==
        'boolean'
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'isActive must be a boolean.',
        },
        {
          status: 400,
        },
      );
    }

    // ========================================================
    // REMOVE READ-ONLY FIELDS
    // ========================================================

    delete body.id;
    delete body.doctorCount;
    delete body.createdAt;
    delete body.updatedAt;

    // ========================================================
    // UPDATE
    // ========================================================

    await docRef.update({
      ...body,

      updatedAt:
        new Date(),
    });

    // ========================================================
    // SYNC DOCTOR SPECIALITY NAME
    // ========================================================

    if (
      typeof body.name ===
      'string'
    ) {
      const doctorsSnapshot =
        await adminDb
          .collection('doctors')
          .where(
            'specialityId',
            '==',
            specialityId,
          )
          .get();

      if (
        !doctorsSnapshot.empty
      ) {
        const batch =
          adminDb.batch();

        for (
          const doctorDoc of
            doctorsSnapshot.docs
        ) {
          batch.update(
            doctorDoc.ref,
            {
              specialityName:
                body.name,

              updatedAt:
                new Date(),
            },
          );
        }

        await batch.commit();
      }
    }

    // ========================================================
    // RETURN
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
        'Doctor speciality updated successfully.',
    });
  } catch (error) {
    console.error(
      'Doctor speciality PATCH error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to update doctor speciality.',
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// DELETE / DEACTIVATE SPECIALITY
// ============================================================

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      specialityId,
    } = await context.params;

    if (!specialityId) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Speciality ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    const docRef =
      adminDb
        .collection(
          'doctorSpecialities',
        )
        .doc(specialityId);

    const snapshot =
      await docRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Doctor speciality not found.',
        },
        {
          status: 404,
        },
      );
    }

    // ========================================================
    // CHECK WHETHER DOCTORS USE IT
    // ========================================================

    const doctorsSnapshot =
      await adminDb
        .collection('doctors')
        .where(
          'specialityId',
          '==',
          specialityId,
        )
        .limit(1)
        .get();

    if (
      !doctorsSnapshot.empty
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'This speciality is assigned to one or more doctors and cannot be deleted.',
        },
        {
          status: 409,
        },
      );
    }

    await docRef.delete();

    return NextResponse.json({
      success: true,

      message:
        'Doctor speciality deleted successfully.',
    });
  } catch (error) {
    console.error(
      'Doctor speciality DELETE error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to delete doctor speciality.',
      },
      {
        status: 500,
      },
    );
  }
}