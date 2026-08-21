import {
  NextRequest,
  NextResponse,
} from 'next/server';

import {
  requireSuperAdmin,
} from '@/lib/api/admin-auth';

import {
  adminAuth,
  adminDb,
} from '@/lib/firebase/admin';

import {
  serializeFirestoreData,
} from '@/lib/firebase/serialize-firestore';

// ============================================================
// CONSTANTS
// ============================================================

const PAGE_SIZE = 20;

// ============================================================
// TYPES
// ============================================================

type AccountStatus =
  | 'active'
  | 'disabled'
  | 'unknown';

type UserRecord = {
  id: string;

  profile?: {
    name?: string | null;
    email?: string | null;
    phoneNumber?: string | null;
    photoUrl?: string | null;
  } | null;

  healthInformation?: Record<
    string,
    unknown
  > | null;

  accountStatus: AccountStatus;

  createdAt?: unknown;

  updatedAt?: unknown;
};

// ============================================================
// GET USERS
// ============================================================

export async function GET(
  request: NextRequest,
) {
  try {
    // ==========================================================
    // SECURITY
    // ==========================================================

    await requireSuperAdmin(request)

    // ==========================================================
    // QUERY PARAMETERS
    // ==========================================================

    const {
      searchParams,
    } = new URL(request.url);

    const pageParam =
      Number(
        searchParams.get(
          'page',
        ) ?? '1',
      );

    const page = Math.max(
      1,
      Number.isFinite(
        pageParam,
      )
        ? pageParam
        : 1,
    );

    const search =
      (
        searchParams.get(
          'search',
        ) ?? ''
      )
        .trim()
        .toLowerCase();

    const statusFilter =
      searchParams.get('status');

    const contactFilter =
      searchParams.get('contact');

    const healthFilter =
      searchParams.get('health');

    // ==========================================================
    // 1. GET FIREBASE AUTH USERS
    // ==========================================================

    const authUsers: Awaited<
      ReturnType<
        typeof adminAuth.listUsers
      >
    >['users'] = [];

    let authPageToken:
      | string
      | undefined;

    do {
      const result =
        await adminAuth.listUsers(
          1000,
          authPageToken,
        );

      authUsers.push(
        ...result.users,
      );

      authPageToken =
        result.pageToken;
    } while (
      authPageToken
    );

    console.log(
      `Firebase Auth users: ${authUsers.length}`,
    );

    // ==========================================================
    // 2. GET FIRESTORE USERS
    // ==========================================================

    const firestoreSnapshot =
      await adminDb
        .collection('users')
        .get();

    const firestoreUsers =
      firestoreSnapshot.docs.map(
        (doc) => {
          const data =
            serializeFirestoreData(
              doc.data(),
            ) as Record<
              string,
              unknown
            >;

          return {
            id: doc.id,
            ...data,
          };
        },
      );

    console.log(
      `Firestore users: ${firestoreUsers.length}`,
    );

    // ==========================================================
    // 3. CREATE MAP FROM FIRESTORE USERS
    // ==========================================================

    const firestoreUserMap =
      new Map<
        string,
        Record<
          string,
          unknown
        >
      >();

    for (
      const user of firestoreUsers
    ) {
      firestoreUserMap.set(
        user.id,
        user,
      );
    }

    // ==========================================================
    // 4. MERGE AUTH + FIRESTORE
    // ==========================================================

    const mergedUsersMap =
      new Map<
        string,
        UserRecord
      >();

    // ==========================================================
    // 4A. ADD FIREBASE AUTH USERS
    // ==========================================================

    for (
      const authUser of authUsers
    ) {
      const firestoreUser =
        firestoreUserMap.get(
          authUser.uid,
        );

      const firestoreProfile =
        firestoreUser
          ?.profile as
          | Record<
              string,
              unknown
            >
          | undefined;

      const profile = {
        // Firestore first
        // because it contains
        // your application's
        // profile data.

        name:
          firestoreProfile?.name ??
          authUser.displayName ??
          null,

        email:
          firestoreProfile?.email ??
          authUser.email ??
          null,

        phoneNumber:
          firestoreProfile?.phoneNumber ??
          authUser.phoneNumber ??
          null,

        photoUrl:
          firestoreProfile?.photoUrl ??
          authUser.photoURL ??
          null,
      };

      const mergedUser:
        UserRecord = {
        id: authUser.uid,

        profile,

        healthInformation:
          (firestoreUser
            ?.healthInformation as
            | Record<
                string,
                unknown
              >
            | null) ??
          null,

        accountStatus:
          authUser.disabled
            ? 'disabled'
            : 'active',

        createdAt:
          firestoreUser
            ?.createdAt ??
          authUser.metadata
            .creationTime ??
          null,

        updatedAt:
          firestoreUser
            ?.updatedAt ??
          authUser.metadata
            .lastSignInTime ??
          null,
      };

      mergedUsersMap.set(
        authUser.uid,
        mergedUser,
      );
    }

    // ==========================================================
    // 4B. ADD FIRESTORE-ONLY USERS
    // ==========================================================

    for (
      const firestoreUser of firestoreUsers
    ) {
      // If already exists in Auth,
      // it has already been merged.

      if (
        mergedUsersMap.has(
          firestoreUser.id,
        )
      ) {
        continue;
      }

      const firestoreProfile =
        firestoreUser.profile as
          | Record<
              string,
              unknown
            >
          | undefined;

      const mergedUser:
        UserRecord = {
        id: firestoreUser.id,

        profile:
          firestoreProfile
            ? {
                name:
                  firestoreProfile.name ??
                  null,

                email:
                  firestoreProfile.email ??
                  null,

                phoneNumber:
                  firestoreProfile.phoneNumber ??
                  null,

                photoUrl:
                  firestoreProfile.photoUrl ??
                  null,
              }
            : null,

        healthInformation:
          (firestoreUser.healthInformation as
            | Record<
                string,
                unknown
              >
            | null) ??
          null,

        // There is no Firebase Auth
        // record for this user.

        accountStatus:
          'unknown',

        createdAt:
          firestoreUser.createdAt ??
          null,

        updatedAt:
          firestoreUser.updatedAt ??
          null,
      };

      mergedUsersMap.set(
        firestoreUser.id,
        mergedUser,
      );
    }

    // ==========================================================
    // 5. CONVERT MAP TO ARRAY
    // ==========================================================

    let users =
      Array.from(
        mergedUsersMap.values(),
      );

    console.log(
      `Merged unique users: ${users.length}`,
    );

    // ==========================================================
    // 6. SEARCH
    // ==========================================================

    if (search) {
      users =
        users.filter(
          (user) => {
            const profile =
              user.profile;

            const name =
              String(
                profile?.name ??
                  '',
              ).toLowerCase();

            const email =
              String(
                profile?.email ??
                  '',
              ).toLowerCase();

            const phone =
              String(
                profile?.phoneNumber ??
                  '',
              ).toLowerCase();

            const userId =
              user.id.toLowerCase();

            return (
              name.includes(
                search,
              ) ||
              email.includes(
                search,
              ) ||
              phone.includes(
                search,
              ) ||
              userId.includes(
                search,
              )
            );
          },
        );
    }

    if (
      statusFilter === 'active' ||
      statusFilter === 'disabled' ||
      statusFilter === 'unknown'
    ) {
      users = users.filter(
        (user) => user.accountStatus === statusFilter,
      );
    }

    if (
      contactFilter === 'email' ||
      contactFilter === 'phone' ||
      contactFilter === 'missing'
    ) {
      users = users.filter((user) => {
        const email = String(user.profile?.email ?? '').trim();
        const phone = String(user.profile?.phoneNumber ?? '').trim();

        if (contactFilter === 'email') {
          return email.length > 0;
        }

        if (contactFilter === 'phone') {
          return phone.length > 0;
        }

        return email.length === 0 && phone.length === 0;
      });
    }

    if (
      healthFilter === 'complete' ||
      healthFilter === 'missing'
    ) {
      users = users.filter((user) => {
        const health = user.healthInformation;
        const hasHealth =
          Boolean(health) &&
          Object.values(health).some(
            (value) =>
              value !== null &&
              value !== undefined &&
              String(value).trim().length > 0,
          );

        return healthFilter === 'complete' ? hasHealth : !hasHealth;
      });
    }

    // ==========================================================
    // 7. SORT
    // ==========================================================

    users.sort(
      (a, b) => {
        const aDate =
          a.createdAt
            ? new Date(
                String(
                  a.createdAt,
                ),
              ).getTime()
            : 0;

        const bDate =
          b.createdAt
            ? new Date(
                String(
                  b.createdAt,
                ),
              ).getTime()
            : 0;

        return (
          bDate - aDate
        );
      },
    );

    // ==========================================================
    // 8. PAGINATION
    // ==========================================================

    const total =
      users.length;

    const totalPages =
      Math.max(
        1,
        Math.ceil(
          total /
            PAGE_SIZE,
        ),
      );

    const safePage =
      Math.min(
        page,
        totalPages,
      );

    const start =
      (safePage - 1) *
      PAGE_SIZE;

    const paginatedUsers =
      users.slice(
        start,
        start +
          PAGE_SIZE,
      );

    // ==========================================================
    // 9. RESPONSE
    // ==========================================================

    return NextResponse.json({
      success: true,

      data: {
        users:
          paginatedUsers,

        pagination: {
          page:
            safePage,

          pageSize:
            PAGE_SIZE,

          total,

          totalPages,
        },
      },
    });
  } catch (error) {
    console.error(
      'Users API error:',
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : 'Unable to load users.',
      },
      {
        status: 500,
      },
    );
  }
}