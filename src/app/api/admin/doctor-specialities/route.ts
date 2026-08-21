import { NextRequest, NextResponse } from 'next/server';

import { requireSuperAdmin } from '@/lib/api/admin-auth';

import { adminDb } from '@/lib/firebase/admin';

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
// GET SPECIALITIES
// ============================================================

export async function GET(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    const { searchParams } =
      new URL(request.url);

    const search =
      searchParams
        .get('search')
        ?.trim()
        .toLowerCase() ?? '';

    const activeParam =
      searchParams.get('active');

    const requestedPage =
      Number(
        searchParams.get('page') ?? 1,
      );

    const requestedPageSize =
      Number(
        searchParams.get(
          'pageSize',
        ) ?? 20,
      );

    const page =
      Number.isFinite(
        requestedPage,
      ) &&
      requestedPage > 0
        ? Math.floor(
            requestedPage,
          )
        : 1;

    const pageSize =
      Number.isFinite(
        requestedPageSize,
      ) &&
      requestedPageSize > 0
        ? Math.min(
            Math.floor(
              requestedPageSize,
            ),
            100,
          )
        : 20;

    // ========================================================
    // SORT
    // ========================================================

    const allowedSortFields = [
      'name',
      'sortOrder',
      'createdAt',
      'updatedAt',
    ] as const;

    type SortField =
      (typeof allowedSortFields)[number];

    const requestedSort =
      searchParams.get('sortBy');

    const sortBy: SortField =
      allowedSortFields.includes(
        requestedSort as SortField,
      )
        ? (requestedSort as SortField)
        : 'sortOrder';

    const sortOrder =
      searchParams.get(
        'sortOrder',
      ) === 'desc'
        ? 'desc'
        : 'asc';

    // ========================================================
    // FETCH
    // ========================================================

    let snapshot =
      await adminDb
        .collection(
          'doctorSpecialities',
        )
        .get();

    // ========================================================
    // NORMALIZE
    // ========================================================

    let specialities =
      snapshot.docs.map(
        (doc) => {
          const data =
            serializeFirestoreData(
              doc.data(),
            ) as Record<
              string,
              unknown
            >;

          return {
            id: doc.id,

            ...data,

            name:
              typeof data.name ===
              'string'
                ? data.name
                : '',

            icon:
              typeof data.icon ===
              'string'
                ? data.icon
                : 'medical_services',

            sortOrder:
              Number(
                data.sortOrder,
              ) || 0,

            isActive:
              data.isActive !== false,

            doctorCount:
              Number(
                data.doctorCount,
              ) || 0,
          };
        },
      );

    // ========================================================
    // ACTIVE FILTER
    // ========================================================

    if (
      activeParam === 'true' ||
      activeParam === 'false'
    ) {
      const active =
        activeParam === 'true';

      specialities =
        specialities.filter(
          (item) =>
            item.isActive ===
            active,
        );
    }

    // ========================================================
    // SEARCH
    // ========================================================

    if (search) {
      specialities =
        specialities.filter(
          (item) =>
            item.name
              .toLowerCase()
              .includes(search),
        );
    }

    // ========================================================
    // DOCTOR COUNTS
    // ========================================================

    const doctorsSnapshot =
      await adminDb
        .collection('doctors')
        .get();

    const doctorCounts =
      new Map<
        string,
        number
      >();

    for (
      const doctorDoc of
        doctorsSnapshot.docs
    ) {
      const doctor =
        doctorDoc.data();

      const specialityId =
        typeof doctor.specialityId ===
        'string'
          ? doctor.specialityId
          : '';

      if (
        !specialityId
      ) {
        continue;
      }

      doctorCounts.set(
        specialityId,
        (doctorCounts.get(
          specialityId,
        ) ?? 0) + 1,
      );
    }

    specialities =
      specialities.map(
        (item) => ({
          ...item,

          doctorCount:
            doctorCounts.get(
              item.id,
            ) ?? 0,
        }),
      );

    // ========================================================
    // SORT
    // ========================================================

    specialities.sort(
      (a, b) => {
        const first =
          a[sortBy];

        const second =
          b[sortBy];

        let comparison = 0;

        if (
          typeof first ===
            'number' &&
          typeof second ===
            'number'
        ) {
          comparison =
            first - second;
        } else {
          comparison =
            String(first).localeCompare(
              String(second),
            );
        }

        return sortOrder ===
          'asc'
          ? comparison
          : -comparison;
      },
    );

    // ========================================================
    // PAGINATION
    // ========================================================

    const total =
      specialities.length;

    const totalPages =
      Math.max(
        1,
        Math.ceil(
          total / pageSize,
        ),
      );

    const safePage =
      Math.min(
        page,
        totalPages,
      );

    const start =
      (safePage - 1) *
      pageSize;

    specialities =
      specialities.slice(
        start,
        start + pageSize,
      );

    // ========================================================
    // RESPONSE
    // ========================================================

    return NextResponse.json({
      success: true,

      data: specialities,

      pagination: {
        page: safePage,
        pageSize,
        total,
        totalPages,
      },

      message:
        'Doctor specialities loaded successfully.',
    });
  } catch (error) {
    console.error(
      'Doctor specialities GET error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to load doctor specialities.',
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// CREATE SPECIALITY
// ============================================================

export async function POST(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    const body =
      (await request.json()) as Record<
        string,
        unknown
      >;

    const name =
      typeof body.name ===
      'string'
        ? body.name.trim()
        : '';

    const icon =
      typeof body.icon ===
      'string'
        ? body.icon.trim()
        : 'medical_services';

    if (!name) {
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

    // ========================================================
    // CHECK DUPLICATE
    // ========================================================

    const existingSnapshot =
      await adminDb
        .collection(
          'doctorSpecialities',
        )
        .where(
          'name',
          '==',
          name,
        )
        .limit(1)
        .get();

    if (
      !existingSnapshot.empty
    ) {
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

    // ========================================================
    // CREATE
    // ========================================================

    const sortOrder =
      Number(
        body.sortOrder,
      ) || 0;

    const docRef =
      await adminDb
        .collection(
          'doctorSpecialities',
        )
        .add({
          name,

          icon,

          sortOrder,

          isActive:
            body.isActive !== false,

          doctorCount: 0,

          createdAt:
            new Date(),

          updatedAt:
            new Date(),
        });

    const snapshot =
      await docRef.get();

    const data =
      serializeFirestoreData(
        snapshot.data(),
      );

    return NextResponse.json(
      {
        success: true,

        data: {
          id: snapshot.id,

          ...(data as Record<
            string,
            unknown
          >),
        },

        message:
          'Doctor speciality created successfully.',
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      'Doctor speciality POST error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to create doctor speciality.',
      },
      {
        status: 500,
      },
    );
  }
}