import { NextRequest, NextResponse } from 'next/server';

import { requireSuperAdmin } from '@/lib/api/admin-auth';
import { adminDb } from '@/lib/firebase/admin';
import { publishAutoNotification } from '@/lib/notifications/publish-auto-notification';

import { syncDoctorFacilityAssignments } from '@/lib/firebase/doctor-facility-links';

// ============================================================
// HELPERS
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

    // Firestore Timestamp
    if (
      typeof object.toDate === 'function'
    ) {
      return (
        object.toDate() as Date
      ).toISOString();
    }

    // Firestore timestamp-like object
    if (
      '_seconds' in object &&
      '_nanoseconds' in object
    ) {
      const seconds =
        Number(object._seconds);

      const nanoseconds =
        Number(
          object._nanoseconds ?? 0,
        );

      return new Date(
        seconds * 1000 +
          Math.floor(
            nanoseconds / 1_000_000,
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
// GET DOCTORS
// ============================================================

export async function GET(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    const { searchParams } =
      new URL(request.url);

    // ========================================================
    // FILTERS
    // ========================================================

    const search =
      searchParams.get('search')
        ?.trim()
        .toLowerCase() ?? '';

    const specialityId =
      searchParams
        .get('specialityId')
        ?.trim() ?? '';

    const activeParam =
      searchParams.get('active');

    const verifiedParam =
      searchParams.get('verified');

    const featuredParam =
      searchParams.get('featured');

    const sponsoredParam =
      searchParams.get('sponsored');

    // ========================================================
    // PAGINATION
    // ========================================================

    const requestedPage = Number(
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
        ? Math.floor(requestedPage)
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
      'experienceYears',
      'rating',
      'reviewCount',
      'consultationFee',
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
        : 'createdAt';

    const sortOrder =
      searchParams.get(
        'sortOrder',
      ) === 'asc'
        ? 'asc'
        : 'desc';

    // ========================================================
    // FIRESTORE QUERY
    // ========================================================

    let query =
      adminDb.collection('doctors');

    if (specialityId) {
      query = query.where(
        'specialityId',
        '==',
        specialityId,
      ) as typeof query;
    }

    if (
      activeParam === 'true' ||
      activeParam === 'false'
    ) {
      query = query.where(
        'isActive',
        '==',
        activeParam === 'true',
      ) as typeof query;
    }

    if (
      verifiedParam === 'true' ||
      verifiedParam === 'false'
    ) {
      query = query.where(
        'isVerified',
        '==',
        verifiedParam === 'true',
      ) as typeof query;
    }

    if (
      featuredParam === 'true' ||
      featuredParam === 'false'
    ) {
      query = query.where(
        'isFeatured',
        '==',
        featuredParam === 'true',
      ) as typeof query;
    }

    if (
      sponsoredParam === 'true' ||
      sponsoredParam === 'false'
    ) {
      query = query.where(
        'isSponsored',
        '==',
        sponsoredParam === 'true',
      ) as typeof query;
    }

    // ========================================================
    // FETCH
    // ========================================================

    const snapshot =
      await query.get();

    // ========================================================
    // NORMALIZE
    // ========================================================

    let doctors =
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

            specialityId:
              typeof data.specialityId ===
              'string'
                ? data.specialityId
                : '',

            specialityName:
              typeof data.specialityName ===
              'string'
                ? data.specialityName
                : '',

            qualification:
              typeof data.qualification ===
              'string'
                ? data.qualification
                : '',

            experienceYears:
              Number(
                data.experienceYears,
              ) || 0,

            about:
              typeof data.about ===
              'string'
                ? data.about
                : '',

            profileImageUrl:
              typeof data.profileImageUrl ===
              'string'
                ? data.profileImageUrl
                : null,

            phone:
              typeof data.phone ===
              'string'
                ? data.phone
                : '',

            clinicName:
              typeof data.clinicName ===
              'string'
                ? data.clinicName
                : '',

            clinicAddress:
              typeof data.clinicAddress ===
              'string'
                ? data.clinicAddress
                : '',

            latitude:
              Number(
                data.latitude,
              ) || 0,

            longitude:
              Number(
                data.longitude,
              ) || 0,

            rating:
              Number(
                data.rating,
              ) || 0,

            reviewCount:
              Number(
                data.reviewCount,
              ) || 0,

            consultationFee:
              Number(
                data.consultationFee,
              ) || 0,

            isVerified:
              data.isVerified === true,

            isFeatured:
              data.isFeatured === true,

            isSponsored:
              data.isSponsored === true,

            isActive:
              data.isActive !== false,

            facilityIds:
              Array.isArray(
                data.facilityIds,
              )
                ? data.facilityIds
                    .map(
                      (item) =>
                        String(item),
                    )
                : [],
          };
        },
      );

    // ========================================================
    // STATUS FILTER (PUBLISHED, SCHEDULED, DRAFT)
    // ========================================================

    if (activeParam === 'published') {
      doctors = doctors.filter((doc) => {
        if (doc.isActive === false) return false;
        if (!doc.publishedAt) return true;
        return new Date(String(doc.publishedAt)).getTime() <= Date.now();
      });
    } else if (activeParam === 'scheduled') {
      doctors = doctors.filter((doc) => {
        if (doc.isActive === false) return false;
        if (!doc.publishedAt) return false;
        return new Date(String(doc.publishedAt)).getTime() > Date.now();
      });
    } else if (activeParam === 'draft') {
      doctors = doctors.filter((doc) => doc.isActive === false);
    }

    // ========================================================
    // SEARCH
    // ========================================================

    if (search) {
      doctors =
        doctors.filter(
          (doctor) => {
            const searchableText =
              [
                doctor.name,
                doctor.specialityName,
                doctor.qualification,
                doctor.clinicName,
                doctor.clinicAddress,
                doctor.phone,
              ]
                .filter(Boolean)
                .join(' ')
                .toLowerCase();

            return searchableText.includes(
              search,
            );
          },
        );
    }

    // ========================================================
    // SORT
    // ========================================================

    doctors.sort(
      (a, b) => {
        const first =
          a[sortBy] as
            | string
            | number
            | null
            | undefined;

        const second =
          b[sortBy] as
            | string
            | number
            | null
            | undefined;

        if (
          first === null ||
          first === undefined
        ) {
          return 1;
        }

        if (
          second === null ||
          second === undefined
        ) {
          return -1;
        }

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

        return sortOrder === 'asc'
          ? comparison
          : -comparison;
      },
    );

    // ========================================================
    // PAGINATION
    // ========================================================

    const total =
      doctors.length;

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

    const paginatedDoctors =
      doctors.slice(
        start,
        start + pageSize,
      );

    // ========================================================
    // RESPONSE
    // ========================================================

    return NextResponse.json({
      success: true,

      data: paginatedDoctors,

      pagination: {
        page: safePage,
        pageSize,
        total,
        totalPages,
      },

      message:
        'Doctors loaded successfully.',
    });
  } catch (error) {
    console.error(
      'Admin doctors GET error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to load doctors.',
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// CREATE DOCTOR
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

    // ========================================================
    // BASIC VALIDATION
    // ========================================================

    const name =
      typeof body.name ===
      'string'
        ? body.name.trim()
        : '';

    const specialityId =
      typeof body.specialityId ===
      'string'
        ? body.specialityId.trim()
        : '';

    const specialityName =
      typeof body.specialityName ===
      'string'
        ? body.specialityName.trim()
        : '';

    if (!name) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Doctor name is required.',
        },
        { status: 400 },
      );
    }

    if (!specialityId) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Speciality is required.',
        },
        { status: 400 },
      );
    }

    // ========================================================
    // NORMALIZE DATA
    // ========================================================

    const doctorData = {
      name,

      specialityId,

      specialityName,

      qualification:
        typeof body.qualification ===
        'string'
          ? body.qualification.trim()
          : '',

      experienceYears:
        Number(
          body.experienceYears,
        ) || 0,

      about:
        typeof body.about ===
        'string'
          ? body.about.trim()
          : '',

      profileImageUrl:
        typeof body.profileImageUrl ===
        'string'
          ? body.profileImageUrl.trim()
          : '',

      phone:
        typeof body.phone ===
        'string'
          ? body.phone.trim()
          : '',

      clinicName:
        typeof body.clinicName ===
        'string'
          ? body.clinicName.trim()
          : '',

      clinicAddress:
        typeof body.clinicAddress ===
        'string'
          ? body.clinicAddress.trim()
          : '',

      latitude:
        Number(
          body.latitude,
        ) || 0,

      longitude:
        Number(
          body.longitude,
        ) || 0,

      rating:
        Number(
          body.rating,
        ) || 0,

      reviewCount:
        Number(
          body.reviewCount,
        ) || 0,

      consultationFee:
        Number(
          body.consultationFee,
        ) || 0,

      isVerified:
        body.isVerified === true,

      isFeatured:
        body.isFeatured === true,

      isSponsored:
        body.isSponsored === true,

      isActive:
        body.isActive !== false,

      facilityIds:
        Array.isArray(
          body.facilityIds,
        )
          ? body.facilityIds.map(
              (item) =>
                String(item),
            )
          : [],

      publishedAt: body.publishedAt
        ? new Date(body.publishedAt)
        : new Date(),

      createdAt: body.publishedAt
        ? new Date(body.publishedAt)
        : new Date(),

      updatedAt:
        new Date(),
    };

    // ========================================================
    // CREATE
    // ========================================================

    const docRef =
      await adminDb
        .collection('doctors')
        .add(doctorData);

    // ----------------------------------------------------------
    // AUTO NOTIFY APP USERS
    // ----------------------------------------------------------

    void publishAutoNotification({
      title: `New Doctor Added: ${body.name}`,
      message: `${body.name} (${body.specialityName}) is now available for consultation on GoCare.`,
      type: 'doctor',
      targetId: docRef.id,
      imageUrl: body.profileImageUrl || null,
      attachment: {
        type: 'doctor',
        id: docRef.id,
        title: body.name,
        subtitle: body.specialityName,
        imageUrl: body.profileImageUrl || null,
        actionText: 'View Doctor',
      },
      isActive: true,
    });

    // ========================================================
    // RETURN
    // ========================================================

    const snapshot =
      await docRef.get();

    const serialized =
      serializeFirestoreData(
        snapshot.data(),
      );

    try {
      await syncDoctorFacilityAssignments(
        snapshot.id,
        Array.isArray(doctorData.facilityIds)
          ? doctorData.facilityIds
          : [],
        [],
      );
    } catch (error) {
      console.error(
        'Unable to sync doctor facility assignments:',
        error,
      );
    }

    return NextResponse.json(
      {
        success: true,

        data: {
          id: snapshot.id,
          ...(serialized as Record<
            string,
            unknown
          >),
        },

        message:
          'Doctor created successfully.',
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      'Admin doctors POST error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to create doctor.',
      },
      {
        status: 500,
      },
    );
  }
}