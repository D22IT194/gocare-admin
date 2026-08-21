import {
  adminFetch,
} from '@/lib/api/admin-fetch';

import type {
  FacilitySpeciality,
} from '../types/facility-speciality';

// ============================================================
// API RESPONSE
// ============================================================

type ApiResponse<T> = {
  success?: boolean;

  data?: T;

  message?: string;
};

// ============================================================
// BASE URL
// ============================================================

const getBaseUrl = (
  facilityId: string,
) =>
  `/api/admin/healthcare-facilities/${facilityId}/specialities`;

// ============================================================
// GET FACILITY SPECIALITIES
// ============================================================

export async function getFacilitySpecialities(
  facilityId: string,
): Promise<FacilitySpeciality[]> {
  if (!facilityId) {
    throw new Error(
      'Facility ID is required.',
    );
  }

  const response =
    await adminFetch<
      ApiResponse<FacilitySpeciality[]>
    >(
      getBaseUrl(facilityId),
    );

  if (
    response.success === false
  ) {
    throw new Error(
      response.message ??
        'Unable to load facility specialities.',
    );
  }

  return response.data ?? [];
}

// ============================================================
// GET SINGLE
// ============================================================

export async function getFacilitySpeciality(
  facilityId: string,
  specialityId: string,
): Promise<FacilitySpeciality> {
  if (!facilityId) {
    throw new Error(
      'Facility ID is required.',
    );
  }

  if (!specialityId) {
    throw new Error(
      'Speciality ID is required.',
    );
  }

  const response =
    await adminFetch<
      ApiResponse<FacilitySpeciality>
    >(
      `${getBaseUrl(facilityId)}/${specialityId}`,
    );

  if (
    response.success === false ||
    !response.data
  ) {
    throw new Error(
      response.message ??
        'Unable to load facility speciality.',
    );
  }

  return response.data;
}

// ============================================================
// CREATE
// ============================================================

export async function createFacilitySpeciality(
  facilityId: string,
  data: {
    specialityId: string;
    isActive?: boolean;
  },
): Promise<FacilitySpeciality> {
  if (!facilityId) {
    throw new Error(
      'Facility ID is required.',
    );
  }

  if (!data.specialityId) {
    throw new Error(
      'Speciality ID is required.',
    );
  }

  const response =
    await adminFetch<
      ApiResponse<FacilitySpeciality>
    >(
      getBaseUrl(facilityId),
      {
        method: 'POST',

        body: JSON.stringify(
          data,
        ),
      },
    );

  if (
    response.success === false ||
    !response.data
  ) {
    throw new Error(
      response.message ??
        'Unable to assign speciality.',
    );
  }

  return response.data;
}

// ============================================================
// UPDATE
// ============================================================

export async function updateFacilitySpeciality(
  facilityId: string,
  specialityId: string,
  data: {
    specialityId?: string;
    isActive?: boolean;
  },
): Promise<FacilitySpeciality> {
  if (!facilityId) {
    throw new Error(
      'Facility ID is required.',
    );
  }

  if (!specialityId) {
    throw new Error(
      'Speciality ID is required.',
    );
  }

  const response =
    await adminFetch<
      ApiResponse<FacilitySpeciality>
    >(
      `${getBaseUrl(facilityId)}/${specialityId}`,
      {
        method: 'PUT',

        body: JSON.stringify(
          data,
        ),
      },
    );

  if (
    response.success === false ||
    !response.data
  ) {
    throw new Error(
      response.message ??
        'Unable to update facility speciality.',
    );
  }

  return response.data;
}

// ============================================================
// DELETE
// ============================================================

export async function deleteFacilitySpeciality(
  facilityId: string,
  specialityId: string,
): Promise<void> {
  if (!facilityId) {
    throw new Error(
      'Facility ID is required.',
    );
  }

  if (!specialityId) {
    throw new Error(
      'Speciality ID is required.',
    );
  }

  const response =
    await adminFetch<
      ApiResponse<null>
    >(
      `${getBaseUrl(facilityId)}/${specialityId}`,
      {
        method: 'DELETE',
      },
    );

  if (
    response.success === false
  ) {
    throw new Error(
      response.message ??
        'Unable to remove speciality.',
    );
  }
}