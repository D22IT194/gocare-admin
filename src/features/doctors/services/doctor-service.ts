import { adminFetch } from '@/lib/api/admin-fetch';

import type {
  Doctor,
  DoctorActionResponse,
  DoctorInput,
  DoctorListResponse,
  DoctorResponse,
  GetDoctorsParams,
} from '../types/doctor';

// ============================================================
// GET DOCTORS
// ============================================================

export async function getDoctors(
  params: GetDoctorsParams = {},
): Promise<DoctorListResponse> {
  const searchParams =
    new URLSearchParams();

  // ==========================================================
  // SEARCH
  // ==========================================================

  if (
    typeof params.search === 'string' &&
    params.search.trim()
  ) {
    searchParams.set(
      'search',
      params.search.trim(),
    );
  }

  // ==========================================================
  // SPECIALITY
  // ==========================================================

  if (
    typeof params.specialityId ===
      'string' &&
    params.specialityId.trim()
  ) {
    searchParams.set(
      'specialityId',
      params.specialityId.trim(),
    );
  }

  // ==========================================================
  // ACTIVE
  // ==========================================================

  if (
    params.active !== undefined &&
    params.active !== ''
  ) {
    searchParams.set(
      'active',
      String(params.active),
    );
  }

  // ==========================================================
  // VERIFIED
  // ==========================================================

  if (
    params.verified !== undefined
  ) {
    searchParams.set(
      'verified',
      String(params.verified),
    );
  }

  // ==========================================================
  // FEATURED
  // ==========================================================

  if (
    params.featured !== undefined
  ) {
    searchParams.set(
      'featured',
      String(params.featured),
    );
  }

  // ==========================================================
  // SPONSORED
  // ==========================================================

  if (
    params.sponsored !== undefined
  ) {
    searchParams.set(
      'sponsored',
      String(params.sponsored),
    );
  }

  // ==========================================================
  // PAGE
  // ==========================================================

  if (
    params.page !== undefined
  ) {
    searchParams.set(
      'page',
      String(params.page),
    );
  }

  // ==========================================================
  // PAGE SIZE
  // ==========================================================

  if (
    params.pageSize !== undefined
  ) {
    searchParams.set(
      'pageSize',
      String(params.pageSize),
    );
  }

  // ==========================================================
  // SORT
  // ==========================================================

  if (params.sortBy) {
    searchParams.set(
      'sortBy',
      params.sortBy,
    );
  }

  if (params.sortOrder) {
    searchParams.set(
      'sortOrder',
      params.sortOrder,
    );
  }

  // ==========================================================
  // URL
  // ==========================================================

  const query =
    searchParams.toString();

  const url = query
    ? `/api/admin/doctors?${query}`
    : '/api/admin/doctors';

  // ==========================================================
  // REQUEST
  // ==========================================================

  const response =
    await adminFetch<DoctorListResponse>(
      url,
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to load doctors.',
    );
  }

  // ==========================================================
  // NORMALIZE
  // ==========================================================

  return {
    success: true,

    data: Array.isArray(
      response.data,
    )
      ? response.data
      : [],

    pagination: {
      page:
        Number(
          response.pagination?.page,
        ) || 1,

      pageSize:
        Number(
          response.pagination?.pageSize,
        ) || 20,

      total:
        Number(
          response.pagination?.total,
        ) || 0,

      totalPages:
        Number(
          response.pagination?.totalPages,
        ) || 1,
    },

    message:
      response.message,
  };
}

// ============================================================
// GET SINGLE DOCTOR
// ============================================================

export async function getDoctor(
  doctorId: string,
): Promise<Doctor> {
  if (
    !doctorId?.trim()
  ) {
    throw new Error(
      'Doctor ID is required.',
    );
  }

  const response =
    await adminFetch<DoctorResponse>(
      `/api/admin/doctors/${doctorId}`,
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to load doctor.',
    );
  }

  return response.data;
}

// ============================================================
// CREATE DOCTOR
// ============================================================

export async function createDoctor(
  data: DoctorInput,
): Promise<Doctor> {
  const response =
    await adminFetch<DoctorResponse>(
      '/api/admin/doctors',
      {
        method: 'POST',

        headers: {
          'Content-Type':
            'application/json',
        },

        body: JSON.stringify(
          data,
        ),
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to create doctor.',
    );
  }

  return response.data;
}

// ============================================================
// UPDATE DOCTOR
// ============================================================

export async function updateDoctor(
  doctorId: string,
  data: Partial<DoctorInput>,
): Promise<Doctor> {
  if (
    !doctorId?.trim()
  ) {
    throw new Error(
      'Doctor ID is required.',
    );
  }

  const response =
    await adminFetch<DoctorResponse>(
      `/api/admin/doctors/${doctorId}`,
      {
        method: 'PATCH',

        headers: {
          'Content-Type':
            'application/json',
        },

        body: JSON.stringify(
          data,
        ),
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to update doctor.',
    );
  }

  return response.data;
}

// ============================================================
// ACTIVATE DOCTOR
// ============================================================

export async function activateDoctor(
  doctorId: string,
): Promise<void> {
  if (
    !doctorId?.trim()
  ) {
    throw new Error(
      'Doctor ID is required.',
    );
  }

  const response =
    await adminFetch<DoctorActionResponse>(
      `/api/admin/doctors/${doctorId}`,
      {
        method: 'PATCH',

        headers: {
          'Content-Type':
            'application/json',
        },

        body: JSON.stringify({
          isActive: true,
        }),
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to activate doctor.',
    );
  }
}

// ============================================================
// DEACTIVATE DOCTOR
// ============================================================

export async function deactivateDoctor(
  doctorId: string,
): Promise<void> {
  await updateDoctor(
    doctorId,
    {
      isActive: false,
    },
  );
}

export async function deleteDoctor(
  doctorId: string,
): Promise<void> {
  if (!doctorId?.trim()) {
    throw new Error('Doctor ID is required.');
  }

  const response =
    await adminFetch<DoctorActionResponse>(
      `/api/admin/doctors/${doctorId}`,
      {
        method: 'DELETE',
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ?? 'Unable to delete doctor.',
    );
  }
}

// ============================================================
// VERIFY DOCTOR
// ============================================================

export async function verifyDoctor(
  doctorId: string,
): Promise<void> {
  await updateDoctor(
    doctorId,
    {
      isVerified: true,
    },
  );
}

// ============================================================
// UNVERIFY DOCTOR
// ============================================================

export async function unverifyDoctor(
  doctorId: string,
): Promise<void> {
  await updateDoctor(
    doctorId,
    {
      isVerified: false,
    },
  );
}

// ============================================================
// FEATURE DOCTOR
// ============================================================

export async function featureDoctor(
  doctorId: string,
): Promise<void> {
  await updateDoctor(
    doctorId,
    {
      isFeatured: true,
    },
  );
}

// ============================================================
// UNFEATURE DOCTOR
// ============================================================

export async function unfeatureDoctor(
  doctorId: string,
): Promise<void> {
  await updateDoctor(
    doctorId,
    {
      isFeatured: false,
    },
  );
}

// ============================================================
// SPONSOR DOCTOR
// ============================================================

export async function sponsorDoctor(
  doctorId: string,
): Promise<void> {
  await updateDoctor(
    doctorId,
    {
      isSponsored: true,
    },
  );
}

// ============================================================
// UNSPONSOR DOCTOR
// ============================================================

export async function unsponsorDoctor(
  doctorId: string,
): Promise<void> {
  await updateDoctor(
    doctorId,
    {
      isSponsored: false,
    },
  );
}