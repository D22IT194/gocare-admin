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

// ============================================================
// CONSTANTS
// ============================================================

const COLLECTION_NAME =
  'medicalEquipmentCategories';

const PAGE_SIZE_DEFAULT = 20;

const PAGE_SIZE_MAX = 100;

// ============================================================
// VALIDATION
// ============================================================

const createCategorySchema =
  z.object({
    name: z
      .string()
      .trim()
      .min(
        1,
        'Category name is required.',
      )
      .max(100),

    slug: z
      .string()
      .trim()
      .min(
        1,
        'Slug is required.',
      )
      .max(100)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Slug can only contain lowercase letters, numbers, and hyphens.',
      ),

    description: z
      .string()
      .trim()
      .max(500)
      .optional()
      .or(z.literal('')),

    imageUrl: z
      .string()
      .trim()
      .optional()
      .or(z.literal('')),

    sortOrder: z
      .number()
      .int()
      .min(0)
      .default(0),

    isActive: z
      .boolean()
      .default(true),
  });

// ============================================================
// GET CATEGORIES
// ============================================================

export async function GET(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    // --------------------------------------------------------
    // QUERY PARAMETERS
    // --------------------------------------------------------

    const {
      searchParams,
    } = new URL(request.url);

    const search =
      searchParams
        .get('search')
        ?.trim()
        .toLowerCase() ?? '';

    const activeParam =
      searchParams.get('active');

    const pageParam =
      Number(
        searchParams.get('page') ??
          '1',
      );

    const pageSizeParam =
      Number(
        searchParams.get(
          'pageSize',
        ) ??
          String(
            PAGE_SIZE_DEFAULT,
          ),
      );

    const page = Math.max(
      1,
      Number.isFinite(
        pageParam,
      )
        ? pageParam
        : 1,
    );

    const pageSize = Math.min(
      PAGE_SIZE_MAX,
      Math.max(
        1,
        Number.isFinite(
          pageSizeParam,
        )
          ? pageSizeParam
          : PAGE_SIZE_DEFAULT,
      ),
    );

    // --------------------------------------------------------
    // FIRESTORE
    // --------------------------------------------------------

    const snapshot =
      await adminDb
        .collection(
          COLLECTION_NAME,
        )
        .get();

    let categories =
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
          };
        },
      );

    // --------------------------------------------------------
    // SEARCH
    // --------------------------------------------------------

    if (search) {
      categories =
        categories.filter(
          (category) => {
            const name =
              String(
                category.name ??
                  '',
              ).toLowerCase();

            const slug =
              String(
                category.slug ??
                  '',
              ).toLowerCase();

            const description =
              String(
                category.description ??
                  '',
              ).toLowerCase();

            return (
              name.includes(
                search,
              ) ||
              slug.includes(
                search,
              ) ||
              description.includes(
                search,
              )
            );
          },
        );
    }

    // --------------------------------------------------------
    // ACTIVE FILTER
    // --------------------------------------------------------

    if (
      activeParam ===
      'true'
    ) {
      categories =
        categories.filter(
          (category) =>
            category.isActive ===
            true,
        );
    }

    if (
      activeParam ===
      'false'
    ) {
      categories =
        categories.filter(
          (category) =>
            category.isActive ===
            false,
        );
    }

    // --------------------------------------------------------
    // SORT
    // --------------------------------------------------------

    categories.sort(
      (a, b) => {
        const aOrder =
          Number(
            a.sortOrder ?? 0,
          );

        const bOrder =
          Number(
            b.sortOrder ?? 0,
          );

        if (
          aOrder !==
          bOrder
        ) {
          return (
            aOrder -
            bOrder
          );
        }

        const aName =
          String(
            a.name ?? '',
          ).toLowerCase();

        const bName =
          String(
            b.name ?? '',
          ).toLowerCase();

        return aName.localeCompare(
          bName,
        );
      },
    );

    // --------------------------------------------------------
    // PAGINATION
    // --------------------------------------------------------

    const total =
      categories.length;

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

    const paginatedCategories =
      categories.slice(
        start,
        start + pageSize,
      );

    // --------------------------------------------------------
    // RESPONSE
    // --------------------------------------------------------

    return NextResponse.json({
      success: true,

      data:
        paginatedCategories,

      total,

      page:
        safePage,

      pageSize,

      totalPages,

      message:
        'Medical equipment categories loaded successfully.',
    });
  } catch (error) {
    console.error(
      'Medical equipment category GET error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to load medical equipment categories.',
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// CREATE CATEGORY
// ============================================================

export async function POST(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    // --------------------------------------------------------
    // BODY
    // --------------------------------------------------------

    const body =
      await request.json();

    const result =
      createCategorySchema.safeParse(
        body,
      );

    if (
      !result.success
    ) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Invalid medical equipment category data.',

          errors:
            result.error.flatten()
              .fieldErrors,
        },
        {
          status: 400,
        },
      );
    }

    const category =
      result.data;

    // --------------------------------------------------------
    // DUPLICATE NAME
    // --------------------------------------------------------

    const nameSnapshot =
      await adminDb
        .collection(
          COLLECTION_NAME,
        )
        .where(
          'name',
          '==',
          category.name,
        )
        .limit(1)
        .get();

    if (
      !nameSnapshot.empty
    ) {
      return NextResponse.json(
        {
          success: false,

          message:
            'A medical equipment category with this name already exists.',
        },
        {
          status: 409,
        },
      );
    }

    // --------------------------------------------------------
    // DUPLICATE SLUG
    // --------------------------------------------------------

    const slugSnapshot =
      await adminDb
        .collection(
          COLLECTION_NAME,
        )
        .where(
          'slug',
          '==',
          category.slug,
        )
        .limit(1)
        .get();

    if (
      !slugSnapshot.empty
    ) {
      return NextResponse.json(
        {
          success: false,

          message:
            'A medical equipment category with this slug already exists.',
        },
        {
          status: 409,
        },
      );
    }

    // --------------------------------------------------------
    // CREATE
    // --------------------------------------------------------

    const now =
      new Date();

    const docRef =
      await adminDb
        .collection(
          COLLECTION_NAME,
        )
        .add({
          name:
            category.name,

          slug:
            category.slug,

          description:
            category.description ||
            '',

          imageUrl:
            category.imageUrl ||
            '',

          sortOrder:
            category.sortOrder,

          isActive:
            category.isActive,

          createdAt:
            now,

          updatedAt:
            now,
        });

    // --------------------------------------------------------
    // RESPONSE
    // --------------------------------------------------------

    return NextResponse.json(
      {
        success: true,

        message:
          'Medical equipment category created successfully.',

        data: {
          id:
            docRef.id,

          ...category,

          description:
            category.description ||
            '',

          imageUrl:
            category.imageUrl ||
            '',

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
      'Medical equipment category POST error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to create medical equipment category.',
      },
      {
        status: 500,
      },
    );
  }
}