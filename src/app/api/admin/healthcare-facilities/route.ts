import {
  NextRequest,
  NextResponse,
} from 'next/server';

import {
  Timestamp,
} from 'firebase-admin/firestore';

import {
  getAdminFirestore,
} from '@/lib/firebase/admin/firestore';

import {
  requireSuperAdmin,
} from '@/lib/api/admin-auth';

import { publishAutoNotification } from '@/lib/notifications/publish-auto-notification';

import {
  deriveFacilityCounts,
  getHealthcareFacilityLiveCounts,
} from '@/lib/firebase/healthcare-facility-counts';

// ============================================================
// COLLECTION
// ============================================================

const COLLECTION =
  'healthcare_facilities';

// ============================================================
// DEFAULTS
// ============================================================

const DEFAULT_PAGE = 1;

const DEFAULT_PAGE_SIZE = 20;

const MAX_PAGE_SIZE = 100;

// ============================================================
// HELPERS
// ============================================================

function parseBoolean(
  value: string | null,
): boolean | undefined {
  if (value === null) {
    return undefined;
  }

  if (value === 'true') {
    return true;
  }

  if (value === 'false') {
    return false;
  }

  return undefined;
}

function parseNumber(
  value: string | null,
  fallback: number,
): number {
  const parsed =
    Number(value);

  if (
    !Number.isFinite(parsed)
  ) {
    return fallback;
  }

  return parsed;
}

// ============================================================
// GET
// ============================================================

export async function GET(
  request: NextRequest,
) {
  try {
    // ========================================================
    // AUTH
    // ========================================================

    await requireSuperAdmin(
      request,
    );

    // ========================================================
    // FIRESTORE
    // ========================================================

    const db =
      getAdminFirestore();

    // ========================================================
    // QUERY PARAMS
    // ========================================================

    const searchParams =
      request.nextUrl.searchParams;

    const search =
      searchParams
        .get('search')
        ?.trim()
        .toLowerCase() ?? '';

    const type =
      searchParams.get(
        'type',
      );

    const active =
      parseBoolean(
        searchParams.get(
          'active',
        ),
      );

    const verified =
      parseBoolean(
        searchParams.get(
          'verified',
        ),
      );

    const featured =
      parseBoolean(
        searchParams.get(
          'featured',
        ),
      );

    const sponsored =
      parseBoolean(
        searchParams.get(
          'sponsored',
        ),
      );

    const emergency =
      parseBoolean(
        searchParams.get(
          'emergency',
        ),
      );

    // ========================================================
    // PAGINATION
    // ========================================================

    const page =
      Math.max(
        DEFAULT_PAGE,
        Math.floor(
          parseNumber(
            searchParams.get(
              'page',
            ),
            DEFAULT_PAGE,
          ),
        ),
      );

    const requestedPageSize =
      Math.floor(
        parseNumber(
          searchParams.get(
            'pageSize',
          ),
          DEFAULT_PAGE_SIZE,
        ),
      );

    const pageSize =
      Math.min(
        MAX_PAGE_SIZE,
        Math.max(
          1,
          requestedPageSize,
        ),
      );

    // ========================================================
    // SORT
    // ========================================================

    const sortBy =
      searchParams.get(
        'sortBy',
      ) ?? 'createdAt';

    const sortOrder =
      searchParams.get(
        'sortOrder',
      ) === 'asc'
        ? 'asc'
        : 'desc';

    // ========================================================
    // QUERY
    //
    // Firestore does not support normal contains() search.
    // We therefore load the filtered dataset and perform
    // text search locally.
    // ========================================================

    let query =
      db.collection(
        COLLECTION,
      ) as FirebaseFirestore.Query;

    // ========================================================
    // FILTERS
    // ========================================================

    if (
      active !== undefined
    ) {
      query =
        query.where(
          'isActive',
          '==',
          active,
        );
    }

    if (
      verified !== undefined
    ) {
      query =
        query.where(
          'isVerified',
          '==',
          verified,
        );
    }

    if (
      featured !== undefined
    ) {
      query =
        query.where(
          'isFeatured',
          '==',
          featured,
        );
    }

    if (
      sponsored !== undefined
    ) {
      query =
        query.where(
          'isSponsored',
          '==',
          sponsored,
        );
    }

    if (
      emergency !== undefined
    ) {
      query =
        query.where(
          'isEmergencyAvailable',
          '==',
          emergency,
        );
    }

    const typeFilter =
      String(type ?? '')
        .trim()
        .toLowerCase();

    // ========================================================
    // FETCH
    // ========================================================

    const snapshot =
      await query.get();

    // ========================================================
    // NORMALIZE
    // ========================================================

    let facilities =
      snapshot.docs.map(
        (doc) => {
          const data =
            doc.data();

            const counts =
              deriveFacilityCounts(
                data,
              );

            return {
            id: doc.id,

            ...data,

            createdAt:
              data.createdAt instanceof
              Timestamp
                ? data.createdAt
                    .toDate()
                    .toISOString()
                : data.createdAt ??
                  null,

            updatedAt:
              data.updatedAt instanceof
              Timestamp
                ? data.updatedAt
                    .toDate()
                    .toISOString()
                : data.updatedAt ??
                  null,

            rating:
              Number(
                data.rating ??
                  0,
              ),

            reviewCount:
              Number(
                data.reviewCount ??
                  0,
              ),

            doctorCount:
              counts.doctorCount,

            departmentCount:
              counts.departmentCount,

            specialities:
              Array.isArray(
                data.specialities,
              )
                ? data.specialities
                : [],
          };
        },
      );

    // ========================================================
    // SEARCH
    // ========================================================

    if (search) {
      facilities =
        facilities.filter(
          (facility) => {
            const name =
              String(
                facility.name ??
                  '',
              ).toLowerCase();

            const description =
              String(
                facility.description ??
                  '',
              ).toLowerCase();

            const address =
              String(
                facility.address ??
                  '',
              ).toLowerCase();

            const city =
              String(
                facility.city ??
                  '',
              ).toLowerCase();

            const phone =
              String(
                facility.phone ??
                  '',
              ).toLowerCase();

            const facilityType =
              String(
                facility.type ??
                  '',
              ).toLowerCase();

            const specialities =
              Array.isArray(
                facility.specialities,
              )
                ? facility.specialities
                    .join(' ')
                    .toLowerCase()
                : '';

            return (
              name.includes(
                search,
              ) ||
              description.includes(
                search,
              ) ||
              address.includes(
                search,
              ) ||
              city.includes(
                search,
              ) ||
              phone.includes(
                search,
              ) ||
              facilityType.includes(
                search,
              ) ||
              specialities.includes(
                search,
              )
            );
          },
        );
    }

    if (typeFilter) {
      facilities = facilities.filter((facility) => {
        const facilityType = String(
          facility.type ?? '',
        ).toLowerCase();
        const facilityTypeId = String(
          facility.typeId ?? '',
        ).toLowerCase();
        const facilityTypeName = String(
          facility.typeName ?? '',
        ).toLowerCase();

        return (
          facilityType === typeFilter ||
          facilityTypeId === typeFilter ||
          facilityTypeName === typeFilter
        );
      });
    }

    const activeRaw = searchParams.get('active')?.trim().toLowerCase() ?? '';
    if (activeRaw === 'published') {
      facilities = facilities.filter((fac) => {
        if (fac.isActive === false) return false;
        if (!fac.publishedAt) return true;
        return new Date(String(fac.publishedAt)).getTime() <= Date.now();
      });
    } else if (activeRaw === 'scheduled') {
      facilities = facilities.filter((fac) => {
        if (fac.isActive === false) return false;
        if (!fac.publishedAt) return false;
        return new Date(String(fac.publishedAt)).getTime() > Date.now();
      });
    } else if (activeRaw === 'draft') {
      facilities = facilities.filter((fac) => fac.isActive === false);
    }

    // ========================================================
    // SORT
    // ========================================================

    facilities.sort(
      (a, b) => {
        const aValue =
          a[sortBy] ?? '';

        const bValue =
          b[sortBy] ?? '';

        if (
          aValue ===
          bValue
        ) {
          return 0;
        }

        let result = 0;

        if (
          typeof aValue ===
            'number' &&
          typeof bValue ===
            'number'
        ) {
          result =
            aValue -
            bValue;
        } else {
          result =
            String(
              aValue,
            ).localeCompare(
              String(
                bValue,
              ),
            );
        }

        return sortOrder ===
          'asc'
          ? result
          : -result;
      },
    );

    // ========================================================
    // PAGINATION
    // ========================================================

    const total =
      facilities.length;

    const totalPages =
      Math.max(
        1,
        Math.ceil(
          total /
            pageSize,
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

    const paginatedFacilities =
      facilities.slice(
        start,
        start +
          pageSize,
      );

    const paginatedFacilitiesWithCounts =
      await Promise.all(
        paginatedFacilities.map(
          async (facility) => {
            const counts =
              await getHealthcareFacilityLiveCounts(
                db
                  .collection(
                    COLLECTION,
                  )
                  .doc(
                    facility.id,
                  ),
              );

            return {
              ...facility,
              doctorCount:
                counts.doctorCount,
              departmentCount:
                counts.departmentCount,
              doctorIds:
                counts.doctorIds,
              departmentIds:
                counts.departmentIds,
            };
          },
        ),
      );

    // ========================================================
    // RESPONSE
    // ========================================================

    return NextResponse.json({
      success: true,

      data:
        paginatedFacilitiesWithCounts,

      pagination: {
        page:
          safePage,

        pageSize,

        total,

        totalPages,
      },

      total,

      page:
        safePage,

      pageSize,

      totalPages,

      message:
        'Healthcare facilities loaded successfully.',
    });
  } catch (error) {
    console.error(
      'GET healthcare facilities error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        data: [],

        total: 0,

        page: 1,

        pageSize:
          DEFAULT_PAGE_SIZE,

        totalPages: 0,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to load healthcare facilities.',
      },
      {
        status:
          error instanceof Error &&
          error.message
            .toLowerCase()
            .includes(
              'access denied',
            )
            ? 403
            : 500,
      },
    );
  }
}

// ============================================================
// POST
// ============================================================

export async function POST(
  request: NextRequest,
) {
  try {
    // ========================================================
    // AUTH
    // ========================================================

    await requireSuperAdmin(
      request,
    );

    // ========================================================
    // BODY
    // ========================================================

    const body =
      await request.json();

    // ========================================================
    // BASIC VALIDATION
    // ========================================================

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

    const name =
      String(
        body.name ?? '',
      ).trim();

    const description =
      String(
        body.description ??
          '',
      ).trim();

    const phone =
      String(
        body.phone ?? '',
      ).trim();

    const address =
      String(
        body.address ?? '',
      ).trim();

    const city =
      String(
        body.city ?? '',
      ).trim();

    // ========================================================
    // REQUIRED
    // ========================================================

    if (!name) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Facility name is required.',
        },
        {
          status: 400,
        },
      );
    }

    let resolvedType;

    try {
      resolvedType =
        await resolveFacilityType(
          body,
        );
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

    if (!description) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Facility description is required.',
        },
        {
          status: 400,
        },
      );
    }

    if (!phone) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Phone number is required.',
        },
        {
          status: 400,
        },
      );
    }

    if (!address) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Address is required.',
        },
        {
          status: 400,
        },
      );
    }

    if (!city) {
      return NextResponse.json(
        {
          success: false,

          message:
            'City is required.',
        },
        {
          status: 400,
        },
      );
    }

    // ========================================================
    // LOCATION
    // ========================================================

    const latitude =
      Number(
        body.latitude,
      );

    const longitude =
      Number(
        body.longitude,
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

    // ========================================================
    // FIRESTORE
    // ========================================================

    const db =
      getAdminFirestore();

    const facilities =
      db.collection(
        COLLECTION,
      );

    // ========================================================
    // DATA
    // ========================================================

    const data = {
      name,

      type:
        resolvedType.type,

      typeId:
        resolvedType.typeId,

      typeName:
        resolvedType.typeName,

      description,

      phone,

      email:
        String(
          body.email ?? '',
        ).trim(),

      website:
        String(
          body.website ?? '',
        ).trim(),

      address,

      city,

      latitude,

      longitude,

      logoUrl:
        String(
          body.logoUrl ?? '',
        ).trim(),

      coverImageUrl:
        String(
          body.coverImageUrl ??
            '',
        ).trim(),

      rating: 0,

      reviewCount: 0,

      doctorCount: 0,

      departmentCount: 0,

      specialities:
        Array.isArray(
          body.specialities,
        )
          ? body.specialities
              .map(
                (
                  item: unknown,
                ) =>
                  String(
                    item,
                  ).trim(),
              )
              .filter(
                Boolean,
              )
          : [],

      isActive:
        body.isActive ??
        true,

      isVerified:
        body.isVerified ??
        false,

      isFeatured:
        body.isFeatured ??
        false,

      isSponsored:
        body.isSponsored ??
        false,

      isEmergencyAvailable:
        body.isEmergencyAvailable ??
        false,

      isOpen24Hours:
        body.isOpen24Hours ??
        false,

      publishedAt: body.publishedAt
        ? Timestamp.fromDate(
            new Date(
              body.publishedAt,
            ),
          )
        : Timestamp.now(),

      createdAt: body.publishedAt
        ? Timestamp.fromDate(
            new Date(
              body.publishedAt,
            ),
          )
        : Timestamp.now(),

      updatedAt:
        Timestamp.now(),
    };

    // ========================================================
    // CREATE
    // ========================================================

    const document =
      await facilities.add(
        data,
      );

    // ----------------------------------------------------------
    // AUTO NOTIFY APP USERS
    // ----------------------------------------------------------

    void publishAutoNotification({
      title: `New Healthcare Facility: ${body.name}`,
      message: `${body.name} (${body.typeName || body.type}) in ${body.city} is now registered on GoCare.`,
      type: 'hospital',
      targetId: document.id,
      imageUrl: body.coverImageUrl || body.logoUrl || null,
      attachment: {
        type: 'healthcare_facility',
        id: document.id,
        title: body.name,
        subtitle: `${body.typeName || body.type} · ${body.city}`,
        imageUrl: body.coverImageUrl || body.logoUrl || null,
        actionText: 'View Facility',
      },
      isActive: true,
    });

    // ========================================================
    // RESPONSE
    // ========================================================

    return NextResponse.json(
      {
        success: true,

        data: {
          id: document.id,

          ...data,

          createdAt:
            data.createdAt
              .toDate()
              .toISOString(),

          updatedAt:
            data.updatedAt
              .toDate()
              .toISOString(),
        },

        message:
          'Healthcare facility created successfully.',
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      'POST healthcare facility error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to create healthcare facility.',
      },
      {
        status:
          error instanceof Error &&
          error.message
            .toLowerCase()
            .includes(
              'access denied',
            )
            ? 403
            : 500,
      },
    );
  }
}