import { adminFetch } from '@/lib/api/admin-fetch';

import type {
  FacilityType,
  FacilityTypeInput,
} from '../types/facility-type';

type ListResponse = {
  success: boolean;
  data: FacilityType[];
  message?: string;
};

type ItemResponse = {
  success: boolean;
  data: FacilityType;
  message?: string;
};

const BASE_URL = '/api/admin/facility-types';

export async function getFacilityTypes(
  activeOnly = false,
): Promise<FacilityType[]> {
  const url = activeOnly
    ? `${BASE_URL}?active=true`
    : BASE_URL;

  const response = await adminFetch<ListResponse>(url);

  if (response.success === false) {
    throw new Error(
      response.message ?? 'Unable to load facility types.',
    );
  }

  return response.data ?? [];
}

export async function createFacilityType(
  input: FacilityTypeInput,
): Promise<FacilityType> {
  const response = await adminFetch<ItemResponse>(BASE_URL, {
    method: 'POST',
    body: JSON.stringify(input),
  });

  if (response.success === false || !response.data) {
    throw new Error(
      response.message ?? 'Unable to create facility type.',
    );
  }

  return response.data;
}

export async function updateFacilityType(
  typeId: string,
  input: Partial<FacilityTypeInput>,
): Promise<FacilityType> {
  const response = await adminFetch<ItemResponse>(
    `${BASE_URL}/${typeId}`,
    {
      method: 'PATCH',
      body: JSON.stringify(input),
    },
  );

  if (response.success === false || !response.data) {
    throw new Error(
      response.message ?? 'Unable to update facility type.',
    );
  }

  return response.data;
}

export async function deleteFacilityType(
  typeId: string,
): Promise<void> {
  const response = await adminFetch<{
    success?: boolean;
    message?: string;
  }>(`${BASE_URL}/${typeId}`, {
    method: 'DELETE',
  });

  if (response?.success === false) {
    throw new Error(
      response.message ?? 'Unable to delete facility type.',
    );
  }
}
