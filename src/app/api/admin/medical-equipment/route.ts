import {
  NextRequest,
  NextResponse,
} from 'next/server';

import { z } from 'zod';

import {
  requireSuperAdmin,
} from '@/lib/api/admin-auth';

import {
  adminDb,
} from '@/lib/firebase/admin';

import {
  serializeFirestoreData,
} from '@/lib/firebase/serialize-firestore';
import { publishAutoNotification } from '@/lib/notifications/publish-auto-notification';

// ============================================================
// CONSTANTS
// ============================================================

const COLLECTION_NAME =
  'medicalEquipment';

const DEFAULT_PAGE_SIZE = 20;

const MAX_PAGE_SIZE = 100;

// ============================================================
// VALIDATION
// ============================================================

const stringArraySchema = z
  .array(
    z
      .string()
      .trim()
      .min(
        1,
        'Item cannot be empty.',
      ),
  )
  .default([]);

const medicalEquipmentSchema =
  z.object({
    // ----------------------------------------------------------
    // BASIC INFORMATION
    // ----------------------------------------------------------

    name: z
      .string()
      .trim()
      .min(
        1,
        'Equipment name is required.',
      )
      .max(
        150,
        'Equipment name must be 150 characters or less.',
      ),

    category: z
      .string()
      .trim()
      .min(
        1,
        'Category is required.',
      )
      .max(
        100,
        'Category must be 100 characters or less.',
      ),

    brand: z
      .string()
      .trim()
      .max(
        100,
        'Brand must be 100 characters or less.',
      )
      .optional()
      .or(z.literal('')),

    description: z
      .string()
      .trim()
      .min(
        1,
        'Description is required.',
      )
      .max(
        1000,
        'Description must be 1000 characters or less.',
      ),

    // ----------------------------------------------------------
    // CONTENT
    // ----------------------------------------------------------

    features:
      stringArraySchema,

    usageInstructions:
      stringArraySchema,

    considerations:
      stringArraySchema,

    // ----------------------------------------------------------
    // MEDIA
    // ----------------------------------------------------------

    imageUrl: z
      .string()
      .trim()
      .optional()
      .or(z.literal('')),

    affiliateUrl: z
      .string()
      .trim()
      .url('Enter a valid affiliate URL.')
      .optional()
      .or(z.literal('')),

    affiliateLabel: z
      .string()
      .trim()
      .max(
        80,
        'Affiliate label must be 80 characters or less.',
      )
      .optional()
      .or(z.literal('')),

    // ----------------------------------------------------------
    // FLAGS
    // ----------------------------------------------------------

    isFeatured:
      z
        .boolean()
        .default(false),

    isSponsored:
      z
        .boolean()
        .default(false),

    isActive:
      z
        .boolean()
        .default(true),
  });

// ============================================================
// HELPERS
// ============================================================

function parseBoolean(
  value: string | null,
): boolean | undefined {
  if (
    value === null ||
    value === ''
  ) {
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

function normalizeString(
  value: unknown,
): string {
  return String(
    value ?? '',
  )
    .trim()
    .toLowerCase();
}

// ============================================================
// GET MEDICAL EQUIPMENT
// ============================================================

export async function GET(
  request: NextRequest,
) {
  try {
    // ----------------------------------------------------------
    // SECURITY
    // ----------------------------------------------------------

    await requireSuperAdmin(request)
    // ----------------------------------------------------------
    // QUERY PARAMETERS
    // ----------------------------------------------------------

    const {
      searchParams,
    } = new URL(
      request.url,
    );

    const search =
      searchParams
        .get('search')
        ?.trim()
        .toLowerCase() ?? '';

    const category =
      searchParams
        .get('category')
        ?.trim()
        .toLowerCase() ?? '';

    const active =
      parseBoolean(
        searchParams.get(
          'active',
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

    // ----------------------------------------------------------
    // PAGINATION
    // ----------------------------------------------------------

    const pageParam =
      Number(
        searchParams.get(
          'page',
        ) ?? '1',
      );

    const page =
      Math.max(
        1,
        Number.isFinite(
          pageParam,
        )
          ? Math.floor(
              pageParam,
            )
          : 1,
      );

    const pageSizeParam =
      Number(
        searchParams.get(
          'pageSize',
        ) ??
          DEFAULT_PAGE_SIZE,
      );

    const pageSize =
      Math.min(
        MAX_PAGE_SIZE,
        Math.max(
          1,
          Number.isFinite(
            pageSizeParam,
          )
            ? Math.floor(
                pageSizeParam,
              )
            : DEFAULT_PAGE_SIZE,
        ),
      );

    // ----------------------------------------------------------
    // SORTING
    // ----------------------------------------------------------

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

    const allowedSortFields = [
      'name',
      'createdAt',
      'updatedAt',
      'viewCount',
    ] as const;

    const safeSortBy =
      allowedSortFields.includes(
        sortBy as (
          typeof allowedSortFields
        )[number],
      )
        ? sortBy
        : 'createdAt';

    // ----------------------------------------------------------
    // GET FIRESTORE DATA
    // ----------------------------------------------------------

    const snapshot =
      await adminDb
        .collection(
          COLLECTION_NAME,
        )
        .get();

    let equipment =
      snapshot.docs.map(
        (document) => {
          const data =
            serializeFirestoreData(
              document.data(),
            ) as Record<
              string,
              unknown
            >;

          return {
            id: document.id,
            ...data,
          };
        },
      );

    // ----------------------------------------------------------
    // SEARCH
    // ----------------------------------------------------------

    if (search) {
      equipment =
        equipment.filter(
          (item) => {
            const name =
              normalizeString(
                item.name,
              );

            const brand =
              normalizeString(
                item.brand,
              );

            const description =
              normalizeString(
                item.description,
              );

            const itemCategory =
              normalizeString(
                item.category,
              );

            const features =
              Array.isArray(
                item.features,
              )
                ? item.features
                    .map(
                      (feature) =>
                        normalizeString(
                          feature,
                        ),
                    )
                    .join(' ')
                : '';

            const usageInstructions =
              Array.isArray(
                item.usageInstructions,
              )
                ? item.usageInstructions
                    .map(
                      (instruction) =>
                        normalizeString(
                          instruction,
                        ),
                    )
                    .join(' ')
                : '';

            const considerations =
              Array.isArray(
                item.considerations,
              )
                ? item.considerations
                    .map(
                      (consideration) =>
                        normalizeString(
                          consideration,
                        ),
                    )
                    .join(' ')
                : '';

            return (
              name.includes(
                search,
              ) ||
              brand.includes(
                search,
              ) ||
              description.includes(
                search,
              ) ||
              itemCategory.includes(
                search,
              ) ||
              features.includes(
                search,
              ) ||
              usageInstructions.includes(
                search,
              ) ||
              considerations.includes(
                search,
              )
            );
          },
        );
    }

    // ----------------------------------------------------------
    // CATEGORY FILTER
    // ----------------------------------------------------------

    if (category) {
      equipment =
        equipment.filter(
          (item) =>
            normalizeString(
              item.category,
            ) === category,
        );
    }

    // ----------------------------------------------------------
    // ACTIVE / STATUS FILTER (PUBLISHED, SCHEDULED, DRAFT)
    // ----------------------------------------------------------

    const activeRaw = searchParams.get('active')?.trim().toLowerCase() ?? '';
    if (activeRaw === 'published') {
      equipment = equipment.filter((item) => {
        if (item.isActive === false) return false;
        if (!item.publishedAt) return true;
        return new Date(String(item.publishedAt)).getTime() <= Date.now();
      });
    } else if (activeRaw === 'scheduled') {
      equipment = equipment.filter((item) => {
        if (item.isActive === false) return false;
        if (!item.publishedAt) return false;
        return new Date(String(item.publishedAt)).getTime() > Date.now();
      });
    } else if (activeRaw === 'draft') {
      equipment = equipment.filter((item) => item.isActive === false);
    } else if (
      active !==
      undefined
    ) {
      equipment =
        equipment.filter(
          (item) =>
            item.isActive ===
            active,
        );
    }

    // ----------------------------------------------------------
    // FEATURED FILTER
    // ----------------------------------------------------------

    if (
      featured !==
      undefined
    ) {
      equipment =
        equipment.filter(
          (item) =>
            item.isFeatured ===
            featured,
        );
    }

    // ----------------------------------------------------------
    // SPONSORED FILTER
    // ----------------------------------------------------------

    if (
      sponsored !==
      undefined
    ) {
      equipment =
        equipment.filter(
          (item) =>
            item.isSponsored ===
            sponsored,
        );
    }

    // ----------------------------------------------------------
    // SORT
    // ----------------------------------------------------------

    equipment.sort(
      (a, b) => {
        if (
          safeSortBy ===
          'name'
        ) {
          const aName =
            String(
              a.name ?? '',
            ).toLowerCase();

          const bName =
            String(
              b.name ?? '',
            ).toLowerCase();

          const result =
            aName.localeCompare(
              bName,
            );

          return sortOrder ===
            'asc'
            ? result
            : -result;
        }

        if (
          safeSortBy ===
          'viewCount'
        ) {
          const aViews =
            Number(
              a.viewCount ?? 0,
            );

          const bViews =
            Number(
              b.viewCount ?? 0,
            );

          return sortOrder ===
            'asc'
            ? aViews - bViews
            : bViews - aViews;
        }

        const aDate =
          a[safeSortBy]
            ? new Date(
                String(
                  a[safeSortBy],
                ),
              ).getTime()
            : 0;

        const bDate =
          b[safeSortBy]
            ? new Date(
                String(
                  b[safeSortBy],
                ),
              ).getTime()
            : 0;

        return sortOrder ===
          'asc'
          ? aDate - bDate
          : bDate - aDate;
      },
    );

    // ----------------------------------------------------------
    // TOTAL
    // ----------------------------------------------------------

    const total =
      equipment.length;

    const totalPages =
      Math.max(
        1,
        Math.ceil(
          total / pageSize,
        ),
      );

    // ----------------------------------------------------------
    // SAFE PAGE
    // ----------------------------------------------------------

    const safePage =
      Math.min(
        page,
        totalPages,
      );

    // ----------------------------------------------------------
    // PAGINATION SLICE
    // ----------------------------------------------------------

    const start =
      (safePage - 1) *
      pageSize;

    const paginatedEquipment =
      equipment.slice(
        start,
        start + pageSize,
      );

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json({
      success: true,

      data:
        paginatedEquipment,

      total,

      page:
        safePage,

      pageSize,

      totalPages,

      message:
        'Medical equipment loaded successfully.',
    });
  } catch (error) {
    console.error(
      'Admin medical equipment GET error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to load medical equipment.',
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
// CREATE MEDICAL EQUIPMENT
// ============================================================

export async function POST(
  request: NextRequest,
) {
  try {
    // ----------------------------------------------------------
    // SECURITY
    // ----------------------------------------------------------

    await requireSuperAdmin(request)

    // ----------------------------------------------------------
    // REQUEST BODY
    // ----------------------------------------------------------

    const body =
      await request.json();

    // ----------------------------------------------------------
    // VALIDATION
    // ----------------------------------------------------------

    const result =
      medicalEquipmentSchema.safeParse(
        body,
      );

    if (!result.success) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Invalid medical equipment data.',

          errors:
            result.error.flatten()
              .fieldErrors,
        },
        {
          status: 400,
        },
      );
    }

    const equipment =
      result.data;

    // ----------------------------------------------------------
    // DUPLICATE NAME
    // ----------------------------------------------------------

    const duplicateSnapshot =
      await adminDb
        .collection(
          COLLECTION_NAME,
        )
        .where(
          'name',
          '==',
          equipment.name,
        )
        .limit(10)
        .get();

    if (
      !duplicateSnapshot.empty
    ) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Medical equipment with this name already exists.',
        },
        {
          status: 409,
        },
      );
    }

    // ----------------------------------------------------------
    // CREATE DOCUMENT
    // ----------------------------------------------------------

    const now =
      new Date();

    const docRef =
      await adminDb
        .collection(
          COLLECTION_NAME,
        )
        .add({
          name:
            equipment.name,

          category:
            equipment.category,

          brand:
            equipment.brand || null,

          description:
            equipment.description,

          features:
            equipment.features,

          usageInstructions:
            equipment.usageInstructions,

          considerations:
            equipment.considerations,

          imageUrl:
            equipment.imageUrl ||
            null,

          affiliateUrl:
            equipment.affiliateUrl ||
            null,

          affiliateLabel:
            equipment.affiliateLabel ||
            null,

          isFeatured:
            equipment.isFeatured,

          isSponsored:
            equipment.isSponsored,

          isActive:
            equipment.isActive,

          viewCount:
            0,

          publishedAt: equipment.publishedAt
            ? new Date(equipment.publishedAt)
            : now,

          createdAt: equipment.publishedAt
            ? new Date(equipment.publishedAt)
            : now,

          updatedAt:
            now,
        });

    // ----------------------------------------------------------
    // AUTO NOTIFY APP USERS
    // ----------------------------------------------------------

    void publishAutoNotification({
      title: `New Medical Equipment: ${equipment.name}`,
      message: `${equipment.name} is now available in our medical equipment guide.`,
      type: 'medicalEquipment',
      targetId: docRef.id,
      imageUrl: equipment.imageUrl || null,
      attachment: {
        type: 'medical_equipment',
        id: docRef.id,
        title: equipment.name,
        subtitle: equipment.category,
        imageUrl: equipment.imageUrl || null,
        actionText: 'View Equipment',
      },
      isActive: true,
    });

    // ----------------------------------------------------------
    // RESPONSE DATA
    // ----------------------------------------------------------

    return NextResponse.json(
      {
        success: true,

        message:
          'Medical equipment created successfully.',

        data: {
          id:
            docRef.id,

          ...equipment,

          brand:
            equipment.brand ||
            null,

          imageUrl:
            equipment.imageUrl ||
            null,

          affiliateUrl:
            equipment.affiliateUrl ||
            null,

          affiliateLabel:
            equipment.affiliateLabel ||
            null,

          viewCount:
            0,

          createdAt:
            now.toISOString(),

          updatedAt:
            now.toISOString(),
        },
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      'Admin medical equipment POST error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to create medical equipment.',
      },
      {
        status: 500,
      },
    );
  }
}