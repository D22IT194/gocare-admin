import {
  NextRequest,
  NextResponse,
} from 'next/server';

import {
  requireSuperAdmin,
} from '@/lib/api/admin-auth';

export async function GET(request: NextRequest) {
  try {
    const user =
      await requireSuperAdmin(request)

    return NextResponse.json({
      success: true,
      message:
        'Super Admin verification successful.',
      uid: user.uid,
      email: user.email ?? null,
    });
  } catch (error) {
    console.error(
      'Admin verification failed:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          'Unauthorized.',
      },
      {
        status: 401,
      },
    );
  }
}