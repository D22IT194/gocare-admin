import {
  NextRequest,
  NextResponse,
} from 'next/server';

import {
  FieldValue,
} from 'firebase-admin/firestore';

import {
  requireSuperAdmin,
} from '@/lib/api/admin-auth';

import {
  adminDb,
} from '@/lib/firebase/admin';

// ============================================================
// TYPES
// ============================================================

type RouteContext = {
  params: Promise<{
    categoryId: string;
  }>;
};

// ============================================================
// GET CATEGORY
// ============================================================

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    // ----------------------------------------------------------
    // AUTHENTICATION
    // ----------------------------------------------------------

    await requireSuperAdmin(
      request,
    );

    // ----------------------------------------------------------
    // PARAMS
    // ----------------------------------------------------------

    const {
      categoryId,
    } = await context.params;

    if (!categoryId) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Category ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    // ----------------------------------------------------------
    // FIRESTORE
    // ----------------------------------------------------------

    const snapshot =
      await adminDb
        .collection(
          'medicineCategories',
        )
        .doc(categoryId)
        .get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Medicine category not found.',
        },
        {
          status: 404,
        },
      );
    }

    const data =
      snapshot.data();

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json({
      success: true,

      data: {
        id:
          snapshot.id,

        name:
          data?.name ??
          '',

        description:
          data?.description ??
          '',

        imageUrl:
          data?.imageUrl ??
          '',

        iconName:
          data?.iconName ??
          '',

        isActive:
          data?.isActive !==
          false,

        sortOrder:
          Number(
            data?.sortOrder ??
              0,
          ),
      },
    });
  } catch (error) {
    console.error(
      'Get medicine category error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to load category.',
      },
      {
        status: 500,
      },
    );
  }
}

// ============================================================
// PATCH CATEGORY
// ============================================================

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    // ----------------------------------------------------------
    // AUTHENTICATION
    // ----------------------------------------------------------

    await requireSuperAdmin(
      request,
    );

    // ----------------------------------------------------------
    // PARAMS
    // ----------------------------------------------------------

    const {
      categoryId,
    } = await context.params;

    if (!categoryId) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Category ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    // ----------------------------------------------------------
    // REQUEST BODY
    // ----------------------------------------------------------

    const body =
      await request.json();

    // ----------------------------------------------------------
    // REFERENCE
    // ----------------------------------------------------------

    const categoryRef =
      adminDb
        .collection(
          'medicineCategories',
        )
        .doc(categoryId);

    const snapshot =
      await categoryRef.get();

    if (!snapshot.exists) {
      return NextResponse.json(
        {
          success: false,

          message:
            'Medicine category not found.',
        },
        {
          status: 404,
        },
      );
    }

    // ----------------------------------------------------------
    // UPDATE DATA
    // ----------------------------------------------------------

    const updateData: Record<
      string,
      unknown
    > = {
      updatedAt:
        FieldValue.serverTimestamp(),
    };

    // ----------------------------------------------------------
    // NAME
    // ----------------------------------------------------------

    if (
      typeof body.name ===
      'string'
    ) {
      const name =
        body.name.trim();

      if (!name) {
        return NextResponse.json(
          {
            success: false,

            message:
              'Category name is required.',
          },
          {
            status: 400,
          },
        );
      }

      updateData.name =
        name;
    }

    // ----------------------------------------------------------
    // DESCRIPTION
    // ----------------------------------------------------------

    if (
      typeof body.description ===
      'string'
    ) {
      updateData.description =
        body.description.trim();
    }

    // ----------------------------------------------------------
    // IMAGE URL
    // ----------------------------------------------------------

    if (
      typeof body.imageUrl ===
      'string'
    ) {
      updateData.imageUrl =
        body.imageUrl.trim();
    }

    // ----------------------------------------------------------
    // ICON
    // ----------------------------------------------------------

    if (
      typeof body.iconName ===
      'string'
    ) {
      updateData.iconName =
        body.iconName.trim();
    }

    // ----------------------------------------------------------
    // ACTIVE STATUS
    // ----------------------------------------------------------

    if (
      typeof body.isActive ===
      'boolean'
    ) {
      updateData.isActive =
        body.isActive;
    }

    // ----------------------------------------------------------
    // SORT ORDER
    // ----------------------------------------------------------

    if (
      typeof body.sortOrder ===
      'number'
    ) {
      updateData.sortOrder =
        body.sortOrder;
    }

    // ----------------------------------------------------------
    // UPDATE FIRESTORE
    // ----------------------------------------------------------

    await categoryRef.update(
      updateData,
    );

    // ----------------------------------------------------------
    // GET UPDATED DOCUMENT
    // ----------------------------------------------------------

    const updatedSnapshot =
      await categoryRef.get();

    const data =
      updatedSnapshot.data();

    // ----------------------------------------------------------
    // RESPONSE
    // ----------------------------------------------------------

    return NextResponse.json({
      success: true,

      message:
        'Medicine category updated successfully.',

      data: {
        id:
          updatedSnapshot.id,

        name:
          data?.name ??
          '',

        description:
          data?.description ??
          '',

        imageUrl:
          data?.imageUrl ??
          '',

        iconName:
          data?.iconName ??
          '',

        isActive:
          data?.isActive !==
          false,

        sortOrder:
          Number(
            data?.sortOrder ??
              0,
          ),
      },
    });
  } catch (error) {
    console.error(
      'Update medicine category error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to update category.',
      },
      {
        status: 500,
      },
    );
  }
}