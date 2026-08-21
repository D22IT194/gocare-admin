import { adminFetch } from '@/lib/api/admin-fetch';

import type {
  AssignFacilityDoctorInput,
  FacilityDoctor,
  FacilityDoctorsResponse,
  FacilityDoctorResponse,
  UpdateFacilityDoctorInput,
} from '../types/facility-doctor';

const getBaseUrl = (facilityId: string) =>
  `/api/admin/healthcare-facilities/${facilityId}/doctors`;

function unwrapData<T>(
  response: { success?: boolean; data?: T; message?: string },
  fallbackMessage: string,
): T {
  if (response.success === false || response.data === undefined) {
    throw new Error(response.message ?? fallbackMessage);
  }

  return response.data;
}

export async function getFacilityDoctors(
  facilityId: string,
): Promise<FacilityDoctor[]> {
  if (!facilityId) {
    throw new Error('Facility ID is required.');
  }

  const response = await adminFetch<FacilityDoctorsResponse>(
    getBaseUrl(facilityId),
  );

  return unwrapData(
    response,
    'Unable to load facility doctors.',
  );
}

export async function getFacilityDoctor(
  facilityId: string,
  assignmentId: string,
): Promise<FacilityDoctor> {
  if (!facilityId) {
    throw new Error('Facility ID is required.');
  }

  if (!assignmentId) {
    throw new Error('Assignment ID is required.');
  }

  const response = await adminFetch<FacilityDoctorResponse>(
    `${getBaseUrl(facilityId)}/${assignmentId}`,
  );

  return unwrapData(
    response,
    'Unable to load facility doctor.',
  );
}

export async function assignDoctorToFacility(
  facilityId: string,
  input: AssignFacilityDoctorInput,
): Promise<FacilityDoctor> {
  if (!facilityId) {
    throw new Error('Facility ID is required.');
  }

  if (!input.doctorId) {
    throw new Error('Doctor ID is required.');
  }

  const response = await adminFetch<FacilityDoctorResponse>(
    getBaseUrl(facilityId),
    {
      method: 'POST',
      body: JSON.stringify(input),
    },
  );

  return unwrapData(
    response,
    'Unable to assign doctor.',
  );
}

export async function updateFacilityDoctor(
  facilityId: string,
  assignmentId: string,
  input: UpdateFacilityDoctorInput,
): Promise<FacilityDoctor> {
  if (!facilityId) {
    throw new Error('Facility ID is required.');
  }

  if (!assignmentId) {
    throw new Error('Assignment ID is required.');
  }

  const response = await adminFetch<FacilityDoctorResponse>(
    `${getBaseUrl(facilityId)}/${assignmentId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
  );

  return unwrapData(
    response,
    'Unable to update facility doctor.',
  );
}

export async function removeDoctorFromFacility(
  facilityId: string,
  assignmentId: string,
): Promise<void> {
  if (!facilityId) {
    throw new Error('Facility ID is required.');
  }

  if (!assignmentId) {
    throw new Error('Assignment ID is required.');
  }

  const response = await adminFetch<{
    success?: boolean;
    message?: string;
  }>(`${getBaseUrl(facilityId)}/${assignmentId}`, {
    method: 'DELETE',
  });

  if (response?.success === false) {
    throw new Error(
      response.message ?? 'Unable to remove doctor from facility.',
    );
  }
}

export async function toggleFacilityDoctorStatus(
  facilityId: string,
  assignment: FacilityDoctor,
) {
  return updateFacilityDoctor(
    facilityId,
    assignment.assignmentId,
    {
      isActive: !assignment.isActive,
    },
  );
}

export async function toggleFacilityDoctorFeatured(
  facilityId: string,
  assignment: FacilityDoctor,
) {
  return updateFacilityDoctor(
    facilityId,
    assignment.assignmentId,
    {
      isFeatured: !assignment.isFeatured,
    },
  );
}

export async function toggleFacilityDoctorSponsored(
  facilityId: string,
  assignment: FacilityDoctor,
) {
  return updateFacilityDoctor(
    facilityId,
    assignment.assignmentId,
    {
      isSponsored: !assignment.isSponsored,
    },
  );
}

export async function updateFacilityDoctorDepartment(
  facilityId: string,
  assignmentId: string,
  departmentId: string | null,
) {
  return updateFacilityDoctor(
    facilityId,
    assignmentId,
    {
      departmentId,
    },
  );
}

export async function updateFacilityDoctorSpeciality(
  facilityId: string,
  assignmentId: string,
  specialityId: string | null,
) {
  return updateFacilityDoctor(
    facilityId,
    assignmentId,
    {
      specialityId,
    },
  );
}

export async function updateFacilityDoctorDisplayOrder(
  facilityId: string,
  assignmentId: string,
  displayOrder: number,
) {
  return updateFacilityDoctor(
    facilityId,
    assignmentId,
    {
      displayOrder,
    },
  );
}

export async function updateFacilityDoctorPromotion(
  facilityId: string,
  assignmentId: string,
  input: {
    isFeatured?: boolean;
    isSponsored?: boolean;
    promotionLabel?: string | null;
    promotionStartDate?: string | null;
    promotionEndDate?: string | null;
  },
) {
  return updateFacilityDoctor(
    facilityId,
    assignmentId,
    input,
  );
}
