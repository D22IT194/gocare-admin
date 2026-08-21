import { adminFetch } from '@/lib/api/admin-fetch';

import type {
  DoctorSpeciality,
  DoctorSpecialityActionResponse,
  DoctorSpecialityInput,
  DoctorSpecialityListResponse,
  DoctorSpecialityResponse,
  GetDoctorSpecialitiesParams,
} from '../types/speciality';

// ============================================================
// GET SPECIALITIES
// ============================================================

export async function getDoctorSpecialities(
  params: GetDoctorSpecialitiesParams = {},
): Promise<DoctorSpecialityListResponse> {
  const searchParams =
    new URLSearchParams();

  // ==========================================================
  // SEARCH
  // ==========================================================

  if (
    typeof params.search ===
      'string' &&
    params.search.trim()
  ) {
    searchParams.set(
      'search',
      params.search.trim(),
    );
  }

  // ==========================================================
  // ACTIVE
  // ==========================================================

  if (
    params.active !== undefined
  ) {
    searchParams.set(
      'active',
      String(params.active),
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
    ? `/api/admin/doctor-specialities?${query}`
    : '/api/admin/doctor-specialities';

  // ==========================================================
  // REQUEST
  // ==========================================================

  const response =
    await adminFetch<DoctorSpecialityListResponse>(
      url,
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to load doctor specialities.',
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
// GET ACTIVE SPECIALITIES
// ============================================================

export async function getActiveDoctorSpecialities(): Promise<
  DoctorSpeciality[]
> {
  const response =
    await getDoctorSpecialities({
      active: true,

      page: 1,

      pageSize: 100,
    });

  return response.data;
}

// ============================================================
// GET SINGLE SPECIALITY
// ============================================================

export async function getDoctorSpeciality(
  specialityId: string,
): Promise<DoctorSpeciality> {
  if (
    !specialityId?.trim()
  ) {
    throw new Error(
      'Speciality ID is required.',
    );
  }

  const response =
    await adminFetch<DoctorSpecialityResponse>(
      `/api/admin/doctor-specialities/${specialityId}`,
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to load doctor speciality.',
    );
  }

  return response.data;
}

// ============================================================
// CREATE SPECIALITY
// ============================================================

export async function createDoctorSpeciality(
  data: DoctorSpecialityInput,
): Promise<DoctorSpeciality> {
  const response =
    await adminFetch<DoctorSpecialityResponse>(
      '/api/admin/doctor-specialities',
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
        'Unable to create doctor speciality.',
    );
  }

  return response.data;
}

// ============================================================
// UPDATE SPECIALITY
// ============================================================

export async function updateDoctorSpeciality(
  specialityId: string,
  data: Partial<DoctorSpecialityInput>,
): Promise<DoctorSpeciality> {
  if (
    !specialityId?.trim()
  ) {
    throw new Error(
      'Speciality ID is required.',
    );
  }

  const response =
    await adminFetch<DoctorSpecialityResponse>(
      `/api/admin/doctor-specialities/${specialityId}`,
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
        'Unable to update doctor speciality.',
    );
  }

  return response.data;
}

// ============================================================
// ACTIVATE SPECIALITY
// ============================================================

export async function activateDoctorSpeciality(
  specialityId: string,
): Promise<void> {
  await updateDoctorSpeciality(
    specialityId,
    {
      isActive: true,
    },
  );
}

// ============================================================
// DEACTIVATE SPECIALITY
// ============================================================

export async function deactivateDoctorSpeciality(
  specialityId: string,
): Promise<void> {
  await updateDoctorSpeciality(
    specialityId,
    {
      isActive: false,
    },
  );
}

export async function deleteDoctorSpeciality(
  specialityId: string,
): Promise<void> {
  if (!specialityId?.trim()) {
    throw new Error('Speciality ID is required.');
  }

  const response =
    await adminFetch<DoctorSpecialityActionResponse>(
      `/api/admin/doctor-specialities/${specialityId}`,
      {
        method: 'DELETE',
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to delete doctor speciality.',
    );
  }
}