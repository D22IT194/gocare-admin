import { NextRequest, NextResponse } from "next/server";

import { requireSuperAdmin } from "@/lib/api/admin-auth";
import { adminAuth, adminDb } from "@/lib/firebase/admin";

type RankedItem = {
  id: string;
  title: string;
  metric: number;
  href: string;
  type: string;
};

type NamedCount = {
  name: string;
  value: number;
};

type MonthBucket = NamedCount & {
  key: string;
};

function asRecord(value: unknown) {
  return (value ?? {}) as Record<string, unknown>;
}

function asNumber(value: unknown) {
  const number = Number(value);
  return Number.isFinite(number) ? number : 0;
}

function asString(value: unknown, fallback = "Untitled") {
  const text = String(value ?? "").trim();
  return text || fallback;
}

function isTruthy(value: unknown) {
  return value === true;
}

function toDate(value: unknown): Date | null {
  if (!value) {
    return null;
  }

  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === "object" && value !== null && "toDate" in value) {
    try {
      const date = (value as { toDate: () => Date }).toDate();
      return date instanceof Date && !Number.isNaN(date.getTime())
        ? date
        : null;
    } catch {
      return null;
    }
  }

  const date = new Date(String(value));
  return Number.isNaN(date.getTime()) ? null : date;
}

function hasHealthInfo(value: unknown) {
  const health = asRecord(value);
  return Object.values(health).some((entry) => {
    if (entry === null || entry === undefined) {
      return false;
    }
    return String(entry).trim().length > 0;
  });
}

function rankFromSnapshot(
  snapshot: FirebaseFirestore.QuerySnapshot,
  options: {
    type: string;
    href: (id: string) => string;
    titleKeys: string[];
    metricKeys: string[];
  },
): RankedItem[] {
  return snapshot.docs
    .map((doc) => {
      const data = asRecord(doc.data());
      const title =
        options.titleKeys
          .map((key) => asString(data[key], ""))
          .find((value) => value.length > 0) || "Untitled";
      const metric = Math.max(
        ...options.metricKeys.map((key) => asNumber(data[key])),
        0,
      );

      return {
        id: doc.id,
        title,
        metric,
        href: options.href(doc.id),
        type: options.type,
      };
    })
    .filter((item) => item.metric > 0)
    .sort((a, b) => b.metric - a.metric)
    .slice(0, 8);
}

function countByFlag(
  snapshot: FirebaseFirestore.QuerySnapshot,
  field: string,
) {
  return snapshot.docs.filter((doc) => isTruthy(asRecord(doc.data())[field]))
    .length;
}

async function listAuthUsers() {
  const users: Awaited<ReturnType<typeof adminAuth.listUsers>>["users"] = [];
  let pageToken: string | undefined;

  do {
    const result = await adminAuth.listUsers(1000, pageToken);
    users.push(...result.users);
    pageToken = result.pageToken;
  } while (pageToken);

  return users;
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function lastSixMonths(): MonthBucket[] {
  const now = new Date();
  const months: MonthBucket[] = [];

  for (let index = 5; index >= 0; index -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
    months.push({
      name: date.toLocaleString("en-IN", { month: "short" }),
      value: 0,
      key: monthKey(date),
    });
  }

  return months;
}

export async function GET(request: NextRequest) {
  try {
    await requireSuperAdmin(request);

    const [
      authUsers,
      firestoreUsers,
      medicines,
      equipment,
      doctors,
      facilities,
      blogs,
      firstAid,
      emergency,
      affiliates,
    ] = await Promise.all([
      listAuthUsers(),
      adminDb.collection("users").get(),
      adminDb.collection("medicines").get(),
      adminDb.collection("medicalEquipment").get(),
      adminDb.collection("doctors").get(),
      adminDb.collection("healthcare_facilities").get(),
      adminDb.collection("blogs").get(),
      adminDb.collection("firstAid").get(),
      adminDb.collection("emergencyContacts").get(),
      adminDb.collection("affiliateProducts").get(),
    ]);

    const firestoreMap = new Map(
      firestoreUsers.docs.map((doc) => [doc.id, asRecord(doc.data())]),
    );

    const userIds = new Set<string>();
    let usersActive = 0;
    let usersDisabled = 0;
    let usersUnknown = 0;
    let usersWithEmail = 0;
    let usersWithPhone = 0;
    let usersWithHealth = 0;

    const registrations = lastSixMonths();
    const registrationIndex = new Map(
      registrations.map((month) => [month.key, month]),
    );

    const bumpMonth = (value: unknown) => {
      const date = toDate(value);
      if (!date) {
        return;
      }
      const month = registrationIndex.get(monthKey(date));
      if (month) {
        month.value += 1;
      }
    };

    for (const authUser of authUsers) {
      userIds.add(authUser.uid);
      if (authUser.disabled) {
        usersDisabled += 1;
      } else {
        usersActive += 1;
      }

      const firestoreUser = firestoreMap.get(authUser.uid);
      const profile = asRecord(firestoreUser?.profile);
      const email =
        String(profile.email ?? authUser.email ?? "").trim();
      const phone = String(
        profile.phoneNumber ?? authUser.phoneNumber ?? "",
      ).trim();

      if (email) {
        usersWithEmail += 1;
      }
      if (phone) {
        usersWithPhone += 1;
      }
      if (hasHealthInfo(firestoreUser?.healthInformation)) {
        usersWithHealth += 1;
      }

      bumpMonth(
        firestoreUser?.createdAt ?? authUser.metadata.creationTime ?? null,
      );
    }

    for (const doc of firestoreUsers.docs) {
      if (userIds.has(doc.id)) {
        continue;
      }

      userIds.add(doc.id);
      usersUnknown += 1;

      const data = asRecord(doc.data());
      const profile = asRecord(data.profile);
      if (String(profile.email ?? "").trim()) {
        usersWithEmail += 1;
      }
      if (String(profile.phoneNumber ?? "").trim()) {
        usersWithPhone += 1;
      }
      if (hasHealthInfo(data.healthInformation)) {
        usersWithHealth += 1;
      }
      bumpMonth(data.createdAt);
    }

    const countActive = (snapshot: FirebaseFirestore.QuerySnapshot) =>
      snapshot.docs.filter((doc) => {
        const data = asRecord(doc.data());
        return data.isActive !== false;
      }).length;

    const mostViewed = [
      ...rankFromSnapshot(medicines, {
        type: "Medicine",
        href: (id) => `/medicines/${id}`,
        titleKeys: ["name", "title"],
        metricKeys: ["viewCount"],
      }),
      ...rankFromSnapshot(equipment, {
        type: "Equipment",
        href: (id) => `/medical-equipment/${id}`,
        titleKeys: ["name", "title"],
        metricKeys: ["viewCount"],
      }),
      ...rankFromSnapshot(firstAid, {
        type: "First aid",
        href: (id) => `/first-aid/${id}`,
        titleKeys: ["title", "name"],
        metricKeys: ["viewCount"],
      }),
      ...rankFromSnapshot(emergency, {
        type: "Emergency",
        href: (id) => `/emergency/${id}`,
        titleKeys: ["name", "title"],
        metricKeys: ["viewCount"],
      }),
      ...rankFromSnapshot(blogs, {
        type: "Blog",
        href: (id) => `/content/blogs/${id}`,
        titleKeys: ["title", "name"],
        metricKeys: ["viewCount"],
      }),
    ]
      .sort((a, b) => b.metric - a.metric)
      .slice(0, 8);

    const mostSaved = [
      ...rankFromSnapshot(medicines, {
        type: "Medicine",
        href: (id) => `/medicines/${id}`,
        titleKeys: ["name", "title"],
        metricKeys: ["saveCount", "savedCount", "bookmarkCount", "favoriteCount"],
      }),
      ...rankFromSnapshot(equipment, {
        type: "Equipment",
        href: (id) => `/medical-equipment/${id}`,
        titleKeys: ["name", "title"],
        metricKeys: ["saveCount", "savedCount", "bookmarkCount", "favoriteCount"],
      }),
      ...rankFromSnapshot(firstAid, {
        type: "First aid",
        href: (id) => `/first-aid/${id}`,
        titleKeys: ["title", "name"],
        metricKeys: ["saveCount", "savedCount", "bookmarkCount", "favoriteCount"],
      }),
      ...rankFromSnapshot(blogs, {
        type: "Blog",
        href: (id) => `/content/blogs/${id}`,
        titleKeys: ["title", "name"],
        metricKeys: ["saveCount", "savedCount", "bookmarkCount", "favoriteCount"],
      }),
    ]
      .sort((a, b) => b.metric - a.metric)
      .slice(0, 8);

    const topDoctors = rankFromSnapshot(doctors, {
      type: "Doctor",
      href: (id) => `/doctors/${id}`,
      titleKeys: ["name"],
      metricKeys: ["reviewCount", "rating"],
    }).slice(0, 6);

    const topFacilities = rankFromSnapshot(facilities, {
      type: "Facility",
      href: (id) => `/healthcare/facilities/${id}`,
      titleKeys: ["name"],
      metricKeys: ["reviewCount", "rating"],
    }).slice(0, 6);

    const featuredFrom = (
      snapshot: FirebaseFirestore.QuerySnapshot,
      type: string,
      hrefPrefix: string,
      titleKey: string,
    ): RankedItem[] =>
      snapshot.docs
        .filter((doc) => isTruthy(asRecord(doc.data()).isFeatured))
        .map((doc) => ({
          id: doc.id,
          title: asString(asRecord(doc.data())[titleKey], type),
          metric: 1,
          href: `${hrefPrefix}/${doc.id}`,
          type,
        }));

    const topFeatured = [
      ...featuredFrom(doctors, "Doctor", "/doctors", "name"),
      ...featuredFrom(medicines, "Medicine", "/medicines", "name"),
      ...featuredFrom(equipment, "Equipment", "/medical-equipment", "name"),
      ...featuredFrom(blogs, "Blog", "/content/blogs", "title"),
      ...featuredFrom(emergency, "Emergency", "/emergency", "name"),
    ].slice(0, 8);

    const catalog = {
      medicines: {
        total: medicines.size,
        active: countActive(medicines),
        featured: countByFlag(medicines, "isFeatured"),
      },
      equipment: {
        total: equipment.size,
        active: countActive(equipment),
        featured: countByFlag(equipment, "isFeatured"),
        sponsored: countByFlag(equipment, "isSponsored"),
      },
      doctors: {
        total: doctors.size,
        active: countActive(doctors),
        verified: countByFlag(doctors, "isVerified"),
        featured: countByFlag(doctors, "isFeatured"),
        sponsored: countByFlag(doctors, "isSponsored"),
      },
      facilities: {
        total: facilities.size,
        active: countActive(facilities),
        featured: countByFlag(facilities, "isFeatured"),
        sponsored: countByFlag(facilities, "isSponsored"),
      },
      blogs: {
        total: blogs.size,
        featured: countByFlag(blogs, "isFeatured"),
        sponsored: countByFlag(blogs, "isSponsored"),
      },
      firstAid: {
        total: firstAid.size,
        active: countActive(firstAid),
      },
      emergency: {
        total: emergency.size,
        active: countActive(emergency),
        featured: countByFlag(emergency, "isFeatured"),
      },
      affiliates: {
        total: affiliates.size,
        active: countActive(affiliates),
      },
    };

    return NextResponse.json({
      success: true,
      data: {
        generatedAt: new Date().toISOString(),
        users: {
          total: userIds.size,
          active: usersActive,
          disabled: usersDisabled,
          unknown: usersUnknown,
          withEmail: usersWithEmail,
          withPhone: usersWithPhone,
          withHealth: usersWithHealth,
        },
        catalog,
        distribution: [
          { name: "Medicines", value: catalog.medicines.total },
          { name: "Equipment", value: catalog.equipment.total },
          { name: "Doctors", value: catalog.doctors.total },
          { name: "Facilities", value: catalog.facilities.total },
          { name: "Blogs", value: catalog.blogs.total },
          { name: "First aid", value: catalog.firstAid.total },
          { name: "Emergency", value: catalog.emergency.total },
        ],
        userStatus: [
          { name: "Active", value: usersActive },
          { name: "Disabled", value: usersDisabled },
          { name: "Unknown", value: usersUnknown },
        ],
        registrations: registrations.map(({ name, value }) => ({
          name,
          value,
        })),
        mostViewed,
        mostSaved,
        topDoctors,
        topFacilities,
        topFeatured,
      },
    });
  } catch (error) {
    console.error("Dashboard stats error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load dashboard statistics.",
      },
      { status: 500 },
    );
  }
}
