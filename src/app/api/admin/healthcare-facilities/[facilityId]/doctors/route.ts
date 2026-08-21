import {
  NextRequest,
  NextResponse,
} from 'next/server';

import {
  FieldValue,
} from 'firebase-admin/firestore';

import {
  adminDb,
} from '@/lib/firebase/admin/firestore';

import {
  verifySuperAdmin,
} from '@/lib/auth/verify-super-admin';

import {
  syncHealthcareFacilityCounts,
} from '@/lib/firebase/healthcare-facility-counts';

type RouteContext = {
  params: Promise<{
    facilityId: string;
  }>;
};

const FACILITIES_COLLECTION =
  'healthcare_facilities';

const DOCTORS_COLLECTION =
  'doctors';

function errorResponse(
  message: string,
  status = 500,
) {
  return NextResponse.json(
    {
      success: false,
      data: null,
      message,
    },
    {
      status,
    },
  );
}

function serializeDate(
  value: unknown,
): string | null {
  if (
    value &&
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (
      value as {
        toDate?: unknown;
      }
    ).toDate ===
      'function'
  ) {
    return (
      value as {
        toDate: () => Date;
      }
    )
      .toDate()
      .toISOString();
  }

  if (
    value instanceof Date
  ) {
    return value.toISOString();
  }

  if (
    typeof value === 'string'
  ) {
    return value;
  }

  return null;
}

// ============================================================
// GET
// ============================================================

export async function GET(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await verifySuperAdmin(request);

    const {
      facilityId,
    } = await context.params;

    if (!facilityId) {
      return errorResponse(
        'Facility ID is required.',
        400,
      );
    }

    const facilityRef =
      adminDb
        .collection(
          FACILITIES_COLLECTION,
        )
        .doc(facilityId);

    const facility =
      await facilityRef.get();

    if (!facility.exists) {
      return errorResponse(
        'Healthcare facility not found.',
        404,
      );
    }

    const snapshot =
      await facilityRef
        .collection(
          DOCTORS_COLLECTION,
        )
        .get();

    const doctors =
      snapshot.docs.map(
        (doc) => {
          const data =
            doc.data();

          return {
            assignmentId:
              doc.id,

            facilityId,

            doctorId:
              data.doctorId ?? '',

            doctorName:
              data.doctorName ?? '',

            doctorImageUrl:
              data.doctorImageUrl ??
              data.profileImageUrl ??
              '',

            specialityId:
              data.specialityId ??
              '',

            specialityName:
              data.specialityName ??
              '',

            qualification:
              data.qualification ??
              '',

            experienceYears:
              Number(
                data.experienceYears ??
                  0,
              ),

            departmentId:
              data.departmentId ??
              null,

            departmentName:
              data.departmentName ??
              null,

            displayOrder:
              Number(
                data.displayOrder ??
                  0,
              ),

            isActive:
              data.isActive !== false,

            isFeatured:
              data.isFeatured === true,

            isSponsored:
              data.isSponsored === true,

            promotionLabel:
              data.promotionLabel ??
              null,

            promotionStartDate:
              data.promotionStartDate ??
              null,

            promotionEndDate:
              data.promotionEndDate ??
              null,

            createdAt:
              serializeDate(
                data.createdAt,
              ),

            updatedAt:
              serializeDate(
                data.updatedAt,
              ),
          };
        },
      );

    return NextResponse.json({
      success: true,
      data: doctors,
    });
  } catch (error) {
    console.error(
      'GET facility doctors error:',
      error,
    );

    return errorResponse(
      'Unable to load facility doctors.',
    );
  }
}

// ============================================================
// POST
// ============================================================

export async function POST(
  request: NextRequest,
  context: RouteContext,
) {
  try {
    await verifySuperAdmin(request);

    const {
      facilityId,
    } = await context.params;

    const body =
      (await request.json()) as {
        doctorId?: string;
        specialityId?: string | null;
        departmentId?: string | null;
        displayOrder?: number;
        isActive?: boolean;
        isFeatured?: boolean;
        isSponsored?: boolean;
        promotionLabel?: string | null;
        promotionStartDate?: string | null;
        promotionEndDate?: string | null;
      };

    const doctorId =
      body.doctorId?.trim();

    if (!doctorId) {
      return errorResponse(
        'Doctor ID is required.',
        400,
      );
    }

    const facilityRef =
      adminDb
        .collection(
          FACILITIES_COLLECTION,
        )
        .doc(facilityId);

    const facility =
      await facilityRef.get();

    if (!facility.exists) {
      return errorResponse(
        'Healthcare facility not found.',
        404,
      );
    }

    // ----------------------------------------------------------
    // GLOBAL DOCTOR
    // ----------------------------------------------------------

    const doctorRef =
      adminDb
        .collection('doctors')
        .doc(doctorId);

    const doctorSnapshot =
      await doctorRef.get();

    if (!doctorSnapshot.exists) {
      return errorResponse(
        'Doctor not found.',
        404,
      );
    }

    const doctor =
      doctorSnapshot.data();

    // ----------------------------------------------------------
    // DUPLICATE
    // ----------------------------------------------------------

    const existing =
      await facilityRef
        .collection(
          DOCTORS_COLLECTION,
        )
        .where(
          'doctorId',
          '==',
          doctorId,
        )
        .limit(1)
        .get();

    if (!existing.empty) {
      return errorResponse(
        'Doctor is already assigned to this facility.',
        409,
      );
    }

    // ----------------------------------------------------------
    // SPECIALITY
    // ----------------------------------------------------------

    let specialityName =
      '';

    if (
      body.specialityId
    ) {
      const speciality =
        await adminDb
          .collection(
            'doctorSpecialities',
          )
          .doc(
            body.specialityId,
          )
          .get();

      if (speciality.exists) {
        const data =
          speciality.data();

        specialityName =
          data?.name ??
          data?.title ??
          '';
      }
    }

    // ----------------------------------------------------------
    // DEPARTMENT
    // ----------------------------------------------------------

    let departmentName:
      string | null = null;

    if (
      body.departmentId
    ) {
      const department =
        await facilityRef
          .collection(
            'departments',
          )
          .doc(
            body.departmentId,
          )
          .get();

      if (department.exists) {
        departmentName =
          department.data()
            ?.name ??
          null;
      }
    }

    // ----------------------------------------------------------
    // CREATE
    // ----------------------------------------------------------

    const now =
      new Date();

    const assignment =
      await facilityRef
        .collection(
          DOCTORS_COLLECTION,
        )
        .add({
          doctorId,

          doctorName:
            doctor?.name ??
            doctor?.doctorName ??
            '',

          doctorImageUrl:
            doctor?.profileImageUrl ??
            doctor?.doctorImageUrl ??
            '',

          specialityId:
            body.specialityId ??
            doctor?.specialityId ??
            '',

          specialityName:
            specialityName ||
            doctor?.specialityName ||
            '',

          qualification:
            doctor?.qualification ??
            '',

          experienceYears:
            Number(
              doctor?.experienceYears ??
                0,
            ),

          departmentId:
            body.departmentId ??
            null,

          departmentName,

          displayOrder:
            Number(
              body.displayOrder ??
                0,
            ),

          isActive:
            body.isActive !== false,

          isFeatured:
            body.isFeatured === true,

          isSponsored:
            body.isSponsored === true,

          promotionLabel:
            body.promotionLabel ??
            null,

          promotionStartDate:
            body.promotionStartDate ??
            null,

          promotionEndDate:
            body.promotionEndDate ??
            null,

          createdAt:
            now,

          updatedAt:
            now,
        });

    await facilityRef.update({
      doctorIds: FieldValue.arrayUnion(doctorId),
      updatedAt: FieldValue.serverTimestamp(),
    });

    if (body.departmentId) {
      try {
        await facilityRef
          .collection('departments')
          .doc(body.departmentId)
          .update({
            doctorIds: FieldValue.arrayUnion(doctorId),
            doctorCount: FieldValue.increment(1),
            updatedAt: FieldValue.serverTimestamp(),
          });
      } catch (error) {
        console.error(
          'Unable to sync department doctor assignment:',
          error,
        );
      }
    }

    try {
      await doctorRef.update({
        facilityIds: FieldValue.arrayUnion(facilityId),
        updatedAt: FieldValue.serverTimestamp(),
      });
    } catch (error) {
      console.error(
        'Unable to sync doctor facilityIds:',
        error,
      );
    }

    await syncHealthcareFacilityCounts(facilityRef);

    return NextResponse.json(
      {
        success: true,

        data: {
          assignmentId:
            assignment.id,

          facilityId,

          doctorId,

          doctorName:
            doctor?.name ??
            doctor?.doctorName ??
            '',

          doctorImageUrl:
            doctor?.profileImageUrl ??
            doctor?.doctorImageUrl ??
            '',

          specialityId:
            body.specialityId ??
            doctor?.specialityId ??
            '',

          specialityName:
            specialityName ||
            doctor?.specialityName ||
            '',

          qualification:
            doctor?.qualification ??
            '',

          experienceYears:
            Number(
              doctor?.experienceYears ??
                0,
            ),

          departmentId:
            body.departmentId ??
            null,

          departmentName,

          displayOrder:
            Number(
              body.displayOrder ??
                0,
            ),

          isActive:
            body.isActive !== false,

          isFeatured:
            body.isFeatured === true,

          isSponsored:
            body.isSponsored === true,

          promotionLabel:
            body.promotionLabel ??
            null,

          promotionStartDate:
            body.promotionStartDate ??
            null,

          promotionEndDate:
            body.promotionEndDate ??
            null,

          createdAt:
            now.toISOString(),

          updatedAt:
            now.toISOString(),
        },

        message:
          'Doctor assigned to facility successfully.',
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.error(
      'POST facility doctor error:',
      error,
    );

    return errorResponse(
      'Unable to assign doctor to facility.',
    );
  }
}