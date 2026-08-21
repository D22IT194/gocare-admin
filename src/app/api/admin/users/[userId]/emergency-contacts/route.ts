import { NextRequest, NextResponse } from 'next/server';

import { requireSuperAdmin } from '@/lib/api/admin-auth';
import { adminDb } from '@/lib/firebase/admin';

type RouteContext = {
  params: Promise<{
    userId: string;
  }>;
};

export async function GET(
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
          message: 'User ID is required.',
        },
        { status: 400 },
      );
    }

    const snapshot =
      await adminDb
        .collection('users')
        .doc(userId)
        .collection('emergencyContacts')
        .get();

    const contacts =
      snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

    return NextResponse.json({
      success: true,
      data: contacts,
    });
  } catch (error) {
    console.error(
      'Emergency contacts API error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to load emergency contacts.',
      },
      {
        status: 500,
      },
    );
  }
}