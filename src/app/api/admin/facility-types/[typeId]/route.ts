import {
  NextRequest,
  NextResponse,
} from 'next/server';

import { FieldValue } from 'firebase-admin/firestore';

import { requireSuperAdmin } from '@/lib/api/admin-auth';
import { getAdminFirestore } from '@/lib/firebase/admin/firestore';
import {
  FACILITY_TYPES_COLLECTION,
  slugifyFacilityType,
} from '@/lib/firebase/facility-types';

type RouteContext = {
  params: Promise<{
    typeId: string;
  }>;
};

function serializeType(
  id: string,
  data: FirebaseFirestore.DocumentData,
) {
  return {
    id,
    name: String(data.name ?? ''),
    slug: String(data.slug ?? ''),
    description: String(data.description ?? ''),
    isActive: data.isActive !== false,
    sortOrder: Number(data.sortOrder ?? 0),
    createdAt:
      data.createdAt?.toDate?.().toISOString?.() ??
      data.createdAt ??
      null,
    updatedAt:
      data.updatedAt?.toDate?.().toISOString?.() ??
      data.updatedAt ??
      null,
  };
}

export async function PATCH(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request);

    const { typeId } = await context.params;
    const body = await request.json();
    const db = getAdminFirestore();
    const reference = db
      .collection(FACILITY_TYPES_COLLECTION)
      .doc(typeId);

    const existing = await reference.get();

    if (!existing.exists) {
      return NextResponse.json(
        {
          success: false,
          message: 'Facility type not found.',
        },
        { status: 404 },
      );
    }

    const updateData: Record<string, unknown> = {
      updatedAt: FieldValue.serverTimestamp(),
    };

    if (typeof body.name === 'string') {
      const name = body.name.trim();

      if (name.length < 2) {
        return NextResponse.json(
          {
            success: false,
            message: 'Type name is required.',
          },
          { status: 400 },
        );
      }

      const slug = slugifyFacilityType(name);
      const duplicate = await db
        .collection(FACILITY_TYPES_COLLECTION)
        .where('slug', '==', slug)
        .limit(1)
        .get();

      if (
        !duplicate.empty &&
        duplicate.docs[0].id !== typeId
      ) {
        return NextResponse.json(
          {
            success: false,
            message: 'A facility type with this name already exists.',
          },
          { status: 409 },
        );
      }

      updateData.name = name;
      updateData.slug = slug;
    }

    if (typeof body.description === 'string') {
      updateData.description = body.description.trim();
    }

    if (typeof body.isActive === 'boolean') {
      updateData.isActive = body.isActive;
    }

    if (body.sortOrder !== undefined) {
      updateData.sortOrder = Number(body.sortOrder ?? 0);
    }

    await reference.update(updateData);

    const updated = await reference.get();

    return NextResponse.json({
      success: true,
      data: serializeType(updated.id, updated.data() ?? {}),
    });
  } catch (error) {
    console.error('PATCH facility type error:', error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to update facility type.',
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await requireSuperAdmin(request);

    const { typeId } = await context.params;
    const db = getAdminFirestore();
    const reference = db
      .collection(FACILITY_TYPES_COLLECTION)
      .doc(typeId);

    const existing = await reference.get();

    if (!existing.exists) {
      return NextResponse.json(
        {
          success: false,
          message: 'Facility type not found.',
        },
        { status: 404 },
      );
    }

    const existingData = existing.data() ?? {};
    const slug = String(existingData.slug ?? '');

    const usedById = await db
      .collection('healthcare_facilities')
      .where('typeId', '==', typeId)
      .limit(1)
      .get();

    const usedBySlug = slug
      ? await db
          .collection('healthcare_facilities')
          .where('type', '==', slug)
          .limit(1)
          .get()
      : { empty: true };

    if (!usedById.empty || !usedBySlug.empty) {
      return NextResponse.json(
        {
          success: false,
          message:
            'This type is used by a healthcare facility. Deactivate it instead of deleting.',
        },
        { status: 409 },
      );
    }

    await reference.delete();

    return NextResponse.json({
      success: true,
      data: null,
      message: 'Facility type deleted.',
    });
  } catch (error) {
    console.error('DELETE facility type error:', error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to delete facility type.',
      },
      { status: 500 },
    );
  }
}
