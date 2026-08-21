import {
  NextRequest,
  NextResponse,
} from 'next/server';

import {
  requireSuperAdmin,
} from '@/lib/api/admin-auth';

import {
  adminAuth,
} from '@/lib/firebase/admin';

type RouteContext = {
  params: Promise<{
    userId: string;
  }>;
};

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request)

    const { userId } =
      await context.params;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message:
            'User ID is required.',
        },
        {
          status: 400,
        },
      );
    }

    const body =
      await request.json();

    const disabled =
      body.disabled;

    if (
      typeof disabled !==
      'boolean'
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'disabled must be a boolean.',
        },
        {
          status: 400,
        },
      );
    }

    // Prevent the Super Admin from disabling themselves.
    const superAdminUid =
      process.env.SUPER_ADMIN_UID;

    if (
      userId === superAdminUid
    ) {
      return NextResponse.json(
        {
          success: false,
          message:
            'The Super Admin account cannot be disabled.',
        },
        {
          status: 403,
        },
      );
    }

    await adminAuth.updateUser(
      userId,
      {
        disabled,
      },
    );

    return NextResponse.json({
      success: true,
      data: {
        userId,
        accountStatus:
          disabled
            ? 'disabled'
            : 'active',
      },
    });
  } catch (error) {
    console.error(
      'Update user status error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to update user status.',
      },
      {
        status: 500,
      },
    );
  }
}