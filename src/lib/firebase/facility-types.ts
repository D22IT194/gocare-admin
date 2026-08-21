import { getAdminFirestore } from '@/lib/firebase/admin/firestore';

export const FACILITY_TYPES_COLLECTION = 'facilityTypes';

export function slugifyFacilityType(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export type ResolvedFacilityType = {
  typeId: string;
  type: string;
  typeName: string;
};

const DEFAULT_TYPES = [
  { name: 'Hospital', slug: 'hospital', sortOrder: 1 },
  { name: 'Clinic', slug: 'clinic', sortOrder: 2 },
  { name: 'Diagnostic Center', slug: 'diagnosticCenter', sortOrder: 3 },
  { name: 'Laboratory', slug: 'lab', sortOrder: 4 },
  { name: 'Pharmacy', slug: 'pharmacy', sortOrder: 5 },
];

export async function ensureDefaultFacilityTypes() {
  const db = getAdminFirestore();
  const snapshot = await db
    .collection(FACILITY_TYPES_COLLECTION)
    .limit(1)
    .get();

  if (!snapshot.empty) {
    return;
  }

  const batch = db.batch();
  const now = new Date();

  for (const item of DEFAULT_TYPES) {
    const ref = db.collection(FACILITY_TYPES_COLLECTION).doc();
    batch.set(ref, {
      name: item.name,
      slug: item.slug,
      description: '',
      isActive: true,
      sortOrder: item.sortOrder,
      createdAt: now,
      updatedAt: now,
    });
  }

  await batch.commit();
}

export async function resolveFacilityType(input: {
  typeId?: unknown;
  type?: unknown;
  typeName?: unknown;
}): Promise<ResolvedFacilityType> {
  const db = getAdminFirestore();
  await ensureDefaultFacilityTypes();

  const typeId = String(input.typeId ?? '').trim();
  const type = String(input.type ?? '').trim();

  if (typeId) {
    const document = await db
      .collection(FACILITY_TYPES_COLLECTION)
      .doc(typeId)
      .get();

    if (!document.exists) {
      throw new Error('Selected facility type does not exist.');
    }

    const data = document.data() ?? {};

    if (data.isActive === false) {
      throw new Error('Selected facility type is inactive.');
    }

    return {
      typeId: document.id,
      type: String(data.slug ?? ''),
      typeName: String(data.name ?? ''),
    };
  }

  if (type) {
    const bySlug = await db
      .collection(FACILITY_TYPES_COLLECTION)
      .where('slug', '==', type)
      .limit(1)
      .get();

    const document = bySlug.docs[0];

    if (!document) {
      throw new Error('Invalid healthcare facility type.');
    }

    const data = document.data() ?? {};

    return {
      typeId: document.id,
      type: String(data.slug ?? type),
      typeName: String(data.name ?? type),
    };
  }

  throw new Error('Facility type is required.');
}
