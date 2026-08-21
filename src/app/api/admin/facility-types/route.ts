import {
  NextRequest,
  NextResponse,
} from 'next/server';

import { FieldValue } from 'firebase-admin/firestore';

import { requireSuperAdmin } from '@/lib/api/admin-auth';
import { getAdminFirestore } from '@/lib/firebase/admin/firestore';
import {
  ensureDefaultFacilityTypes,
  FACILITY_TYPES_COLLECTION,
  slugifyFacilityType,
} from '@/lib/firebase/facility-types';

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

export async function GET(request: NextRequest) {
  try {
    await requireSuperAdmin(request);
    await ensureDefaultFacilityTypes();

    const active = request.nextUrl.searchParams.get('active');
    const db = getAdminFirestore();

    const snapshot = await db
      .collection(FACILITY_TYPES_COLLECTION)
      .get();

    let types = snapshot.docs.map((doc) =>
      serializeType(doc.id, doc.data()),
    );

    if (active === 'true') {
      types = types.filter((item) => item.isActive);
    }

    types.sort(
      (a, b) =>
        a.sortOrder - b.sortOrder ||
        a.name.localeCompare(b.name),
    );

    return NextResponse.json({
      success: true,
      data: types,
    });
  } catch (error) {
    console.error('GET facility types error:', error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to load facility types.',
      },
      { status: 500 },
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await requireSuperAdmin(request);

    const body = await request.json();
    const name = String(body.name ?? '').trim();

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
    const db = getAdminFirestore();

    const duplicate = await db
      .collection(FACILITY_TYPES_COLLECTION)
      .where('slug', '==', slug)
      .limit(1)
      .get();

    if (!duplicate.empty) {
      return NextResponse.json(
        {
          success: false,
          message: 'A facility type with this name already exists.',
        },
        { status: 409 },
      );
    }

    const document = await db.collection(FACILITY_TYPES_COLLECTION).add({
      name,
      slug,
      description: String(body.description ?? '').trim(),
      isActive: body.isActive !== false,
      sortOrder: Number(body.sortOrder ?? 0),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    const created = await document.get();

    return NextResponse.json(
      {
        success: true,
        data: serializeType(created.id, created.data() ?? {}),
      },
      { status: 201 },
    );
  } catch (error) {
    console.error('POST facility type error:', error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Unable to create facility type.',
      },
      { status: 500 },
    );
  }
}
