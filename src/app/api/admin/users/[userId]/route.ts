import {
  NextRequest,
  NextResponse,
} from "next/server";

import {
  requireSuperAdmin,
} from "@/lib/api/admin-auth";

import {
  adminDb,
  adminAuth,
} from "@/lib/firebase/admin";

import {
  serializeFirestoreData,
} from "@/lib/firebase/serialize-firestore";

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
    // ============================================================
    // SECURITY
    // ============================================================

    await requireSuperAdmin(request)

    // ============================================================
    // PARAMS
    // ============================================================

    const { userId } =
      await context.params;

    if (!userId) {
      return NextResponse.json(
        {
          success: false,
          message: "User ID is required.",
        },
        {
          status: 400,
        },
      );
    }

    // ============================================================
    // FIREBASE AUTH USER
    // ============================================================

    let authUser:
      | Awaited<
          ReturnType<
            typeof adminAuth.getUser
          >
        >
      | null = null;

    try {
      authUser =
        await adminAuth.getUser(
          userId,
        );
    } catch (error) {
      console.error(
        "Unable to get Firebase Auth user:",
        error,
      );
    }

    // ============================================================
    // FIRESTORE USER
    // ============================================================

    const userSnapshot =
      await adminDb
        .collection("users")
        .doc(userId)
        .get();

    let firestoreData:
      | Record<string, unknown>
      | null = null;

    if (userSnapshot.exists) {
      const serialized =
        serializeFirestoreData(
          userSnapshot.data(),
        );

      firestoreData =
        serialized as Record<
          string,
          unknown
        >;
    }

    // ============================================================
    // USER MUST EXIST IN AT LEAST ONE SOURCE
    // ============================================================

    if (
      !authUser &&
      !userSnapshot.exists
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "User not found.",
        },
        {
          status: 404,
        },
      );
    }

    // ============================================================
    // PROFILE FROM FIRESTORE
    // ============================================================

    const firestoreProfile =
      firestoreData?.profile as
        | Record<string, unknown>
        | undefined;

    // ============================================================
    // PROFILE FROM FIREBASE AUTH
    // ============================================================

    const authProfile =
      authUser
        ? {
            name:
              authUser.displayName ??
              null,

            email:
              authUser.email ??
              null,

            phoneNumber:
              authUser.phoneNumber ??
              null,

            photoUrl:
              authUser.photoURL ??
              null,
          }
        : null;

    // ============================================================
    // MERGE PROFILE
    //
    // Firestore profile has priority.
    // Auth is used as fallback.
    // ============================================================

    const profile = {
      name:
        firestoreProfile?.name ??
        authProfile?.name ??
        null,

      email:
        firestoreProfile?.email ??
        authProfile?.email ??
        null,

      phoneNumber:
        firestoreProfile?.phoneNumber ??
        authProfile?.phoneNumber ??
        null,

      photoUrl:
        firestoreProfile?.photoUrl ??
        authProfile?.photoUrl ??
        null,
    };

    // ============================================================
    // ACCOUNT STATUS
    // ============================================================

    let accountStatus:
      | "active"
      | "disabled"
      | "unknown" = "unknown";

    if (authUser) {
      accountStatus =
        authUser.disabled
          ? "disabled"
          : "active";
    }

    // ============================================================
    // CREATED / UPDATED
    // ============================================================

    const createdAt =
      firestoreData?.createdAt ??
      (authUser?.metadata
        ?.creationTime
        ? new Date(
            authUser.metadata.creationTime,
          ).toISOString()
        : null);

    const lastSignInAt =
      authUser?.metadata?.lastSignInTime
        ? new Date(
            authUser.metadata.lastSignInTime,
          ).toISOString()
        : null;

    const updatedAt =
      firestoreData?.updatedAt ??
      (authUser?.metadata
        ?.lastRefreshTime
        ? new Date(
            authUser.metadata.lastRefreshTime,
          ).toISOString()
        : lastSignInAt);

    // ============================================================
    // FINAL USER
    // ============================================================

    const user = {
      id: userId,

      profile,

      healthInformation:
        firestoreData
          ?.healthInformation ??
        null,

      accountStatus,

      createdAt,

      updatedAt,

      lastSignInAt,
    };

    // ============================================================
    // RESPONSE
    // ============================================================

    return NextResponse.json({
      success: true,

      data: user,
    });
  } catch (error) {
    console.error(
      "User detail API error:",
      error,
    );

    return NextResponse.json(
      {
        success: false,

        message:
          error instanceof Error
            ? error.message
            : "Unable to load user.",
      },
      {
        status: 500,
      },
    );
  }
}