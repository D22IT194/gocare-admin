import {
  adminFetch,
} from '@/lib/api/admin-fetch';

import type {
  FacilityDepartment,
  FacilityDepartmentInput,
} from '../types/facility-department';

type ApiResponse<T> = {
  success: boolean;

  data: T;

  message?: string;
};

// ============================================================
// GET DEPARTMENTS
// ============================================================

export async function getFacilityDepartments(
  facilityId: string,
): Promise<FacilityDepartment[]> {
  if (!facilityId) {
    throw new Error(
      'Facility ID is required.',
    );
  }

  const response =
    await adminFetch<
      ApiResponse<
        FacilityDepartment[]
      >
    >(
      `/api/admin/healthcare-facilities/${facilityId}/departments`,
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to load departments.',
    );
  }

  return response.data ?? [];
}

// ============================================================
// GET DEPARTMENT
// ============================================================

export async function getFacilityDepartment(
  facilityId: string,
  departmentId: string,
): Promise<FacilityDepartment> {
  if (!facilityId) {
    throw new Error(
      'Facility ID is required.',
    );
  }

  if (!departmentId) {
    throw new Error(
      'Department ID is required.',
    );
  }

  const response =
    await adminFetch<
      ApiResponse<FacilityDepartment>
    >(
      `/api/admin/healthcare-facilities/${facilityId}/departments/${departmentId}`,
    );

  if (
    !response.success ||
    !response.data
  ) {
    throw new Error(
      response.message ??
        'Unable to load department.',
    );
  }

  return response.data;
}

// ============================================================
// CREATE
// ============================================================

export async function createFacilityDepartment(
  facilityId: string,
  data: FacilityDepartmentInput,
): Promise<FacilityDepartment> {
  if (!facilityId) {
    throw new Error(
      'Facility ID is required.',
    );
  }

  const response =
    await adminFetch<
      ApiResponse<FacilityDepartment>
    >(
      `/api/admin/healthcare-facilities/${facilityId}/departments`,
      {
        method: 'POST',

        body: JSON.stringify(
          data,
        ),
      },
    );

  if (
    !response.success ||
    !response.data
  ) {
    throw new Error(
      response.message ??
        'Unable to create department.',
    );
  }

  return response.data;
}

// ============================================================
// UPDATE
// ============================================================

export async function updateFacilityDepartment(
  facilityId: string,
  departmentId: string,
  data: Partial<FacilityDepartmentInput>,
): Promise<FacilityDepartment> {
  if (!facilityId) {
    throw new Error(
      'Facility ID is required.',
    );
  }

  if (!departmentId) {
    throw new Error(
      'Department ID is required.',
    );
  }

  const response =
    await adminFetch<
      ApiResponse<FacilityDepartment>
    >(
      `/api/admin/healthcare-facilities/${facilityId}/departments/${departmentId}`,
      {
        method: 'PATCH',

        body: JSON.stringify(
          data,
        ),
      },
    );

  if (
    !response.success ||
    !response.data
  ) {
    throw new Error(
      response.message ??
        'Unable to update department.',
    );
  }

  return response.data;
}

// ============================================================
// DELETE / DEACTIVATE
// ============================================================

export async function deactivateFacilityDepartment(
  facilityId: string,
  departmentId: string,
): Promise<void> {
  if (!facilityId) {
    throw new Error(
      'Facility ID is required.',
    );
  }

  if (!departmentId) {
    throw new Error(
      'Department ID is required.',
    );
  }

  const response =
    await adminFetch<
      ApiResponse<null>
    >(
      `/api/admin/healthcare-facilities/${facilityId}/departments/${departmentId}`,
      {
        method: 'DELETE',
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        'Unable to deactivate department.',
    );
  }
}

// ============================================================
// ASSIGN DOCTORS
// ============================================================

export async function updateDepartmentDoctors(
  facilityId: string,
  departmentId: string,
  doctorIds: string[],
): Promise<FacilityDepartment> {
  return updateFacilityDepartment(
    facilityId,
    departmentId,
    {
      doctorIds,
    },
  );
}