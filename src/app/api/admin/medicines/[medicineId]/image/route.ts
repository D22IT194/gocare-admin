import {
  NextRequest,
  NextResponse,
} from 'next/server';

import {
  requireSuperAdmin,
} from '@/lib/api/admin-auth';

import {
  adminDb,
} from '@/lib/firebase/admin';

type RouteContext = {
  params: Promise<{
    medicineId: string;
  }>;
};

export async function POST(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const {
      medicineId,
    } = await context.params;

    if (!medicineId) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Medicine ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    const medicine =
      await adminDb
        .collection('medicines')
        .doc(medicineId)
        .get();

    if (!medicine.exists) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Medicine not found.',
        },
        {
          status: 404,
        },
      );
    }

    const formData =
      await request.formData();

    const file =
      formData.get('file');

    if (!(file instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Image file is required.',
        },
        {
          status: 400,
        },
      );
    }

    if (
      !file.type.startsWith(
        'image/',
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Only image files are allowed.',
        },
        {
          status: 400,
        },
      );
    }

    const maxSize =
      5 * 1024 * 1024;

    if (
      file.size > maxSize
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'Image size must be less than 5 MB.',
        },
        {
          status: 400,
        },
      );
    }

    /*
     * For Firebase Storage upload,
     * the client will upload directly.
     *
     * This API route validates the
     * medicine before the upload.
     */

    return NextResponse.json({
      success: true,
      data: {
        medicineId,
        fileName: file.name,
        contentType: file.type,
      },
    });
  } catch (error) {
    console.error(
      'Medicine image API error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to upload image.',
      },
      {
        status: 500,
      },
    );
  }
}