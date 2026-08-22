import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  requireSuperAdmin,
} from "@/lib/api/admin-auth";

import {
  adminDb,
} from "@/lib/firebase/admin";

import {
  serializeFirestoreData,
} from "@/lib/firebase/serialize-firestore";

import {
  medicineCategorySchema,
} from "@/features/medicines/categories/schemas/medicine-category-schema";



const COLLECTION_NAME =
  "medicineCategories";

const DEFAULT_MEDICINE_CATEGORIES = [
  {
    name: "Pain Relief",
    description: "Analgesics, anti-inflammatories, and fever reducers.",
    iconName: "pill",
    isActive: true,
    sortOrder: 1,
  },
  {
    name: "Antibiotics",
    description: "Prescription antibacterials and anti-infectives.",
    iconName: "pill",
    isActive: true,
    sortOrder: 2,
  },
  {
    name: "Cold & Cough",
    description: "Decongestants, syrups, lozenges, and antihistamines.",
    iconName: "pill",
    isActive: true,
    sortOrder: 3,
  },
  {
    name: "Vitamins & Supplements",
    description: "Multivitamins, minerals, calcium, and dietary supplements.",
    iconName: "pill",
    isActive: true,
    sortOrder: 4,
  },
  {
    name: "Digestive Health",
    description: "Antacids, laxatives, probiotics, and digestive enzymes.",
    iconName: "pill",
    isActive: true,
    sortOrder: 5,
  },
  {
    name: "Skin Care & Dermatology",
    description: "Topical ointments, antifungals, and medicated creams.",
    iconName: "pill",
    isActive: true,
    sortOrder: 6,
  },
  {
    name: "Cardiovascular & Heart",
    description: "Blood pressure, cholesterol, and cardiac care medications.",
    iconName: "heart",
    isActive: true,
    sortOrder: 7,
  },
  {
    name: "Diabetes Care",
    description: "Insulin, oral hypoglycemics, and blood sugar support.",
    iconName: "pill",
    isActive: true,
    sortOrder: 8,
  },
  {
    name: "First Aid & Antiseptics",
    description: "Disinfectants, bandages, antiseptic liquids, and creams.",
    iconName: "cross",
    isActive: true,
    sortOrder: 9,
  },
];

async function seedIfEmpty() {
  const snapshot = await adminDb
    .collection(COLLECTION_NAME)
    .limit(1)
    .get();

  if (!snapshot.empty) {
    return;
  }

  const batch = adminDb.batch();
  const now = new Date();

  for (const cat of DEFAULT_MEDICINE_CATEGORIES) {
    const docRef = adminDb.collection(COLLECTION_NAME).doc();
    batch.set(docRef, {
      ...cat,
      imageUrl: null,
      createdAt: now,
      updatedAt: now,
    });
  }

  await batch.commit();
}

export async function GET(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    await seedIfEmpty();

    const snapshot = await adminDb
      .collection(COLLECTION_NAME)
      .get();

    type CatRecord = Record<string, unknown> & {
      id: string;
      name?: string;
      sortOrder?: number;
    };

    const categories: CatRecord[] = snapshot.docs.map((doc) => {
      const data = (serializeFirestoreData(doc.data()) ?? {}) as Record<
        string,
        unknown
      >;
      return {
        ...data,
        id: doc.id,
      };
    });

    categories.sort((a, b) => {
      const orderA = typeof a.sortOrder === "number" ? a.sortOrder : 0;
      const orderB = typeof b.sortOrder === "number" ? b.sortOrder : 0;
      if (orderA !== orderB) return orderA - orderB;
      const nameA = String(a.name ?? "").toLowerCase();
      const nameB = String(b.name ?? "").toLowerCase();
      return nameA.localeCompare(nameB);
    });

    return NextResponse.json({
      success: true,
      data: categories,
    });
  } catch (error) {
    console.error(
      "Get medicine categories error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load medicine categories.",
      },
      {
        status: 500,
      },
    );
  }
}

export async function POST(
  request: NextRequest,
) {
  try {
    await requireSuperAdmin(request)

    const body =
      await request.json();

    const parsed =
      medicineCategorySchema.safeParse(
        body,
      );

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Invalid category data.",
          errors:
            parsed.error.flatten()
              .fieldErrors,
        },
        {
          status: 400,
        },
      );
    }

    const data = parsed.data;

    const name = data.name.trim();

    // Prevent duplicate category names.
    const existing =
      await adminDb
        .collection(COLLECTION_NAME)
        .where(
          "name",
          "==",
          name,
        )
        .limit(1)
        .get();

    if (!existing.empty) {
      return NextResponse.json(
        {
          success: false,
          message:
            "A medicine category with this name already exists.",
        },
        {
          status: 409,
        },
      );
    }

    const now =
      new Date();

    const docRef =
      adminDb
        .collection(COLLECTION_NAME)
        .doc();

    await docRef.set({
      name,

      description:
        data.description?.trim() ||
        null,

      imageUrl:
        data.imageUrl?.trim() ||
        null,

      iconName:
        data.iconName?.trim() ||
        null,

      isActive:
        data.isActive,

      sortOrder:
        data.sortOrder,

      createdAt:
        now,

      updatedAt:
        now,
    });

    return NextResponse.json(
      {
        success: true,
        message:
          "Medicine category created successfully.",
        data: {
          id: docRef.id,
        },
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      "Create medicine category error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to create medicine category.",
      },
      {
        status: 500,
      },
    );
  }
}