import {
  adminFetch,
} from '@/lib/api/admin-fetch';

import type {
  GetHealthcareFacilitiesParams,
  HealthcareFacility,
  HealthcareFacilityActionResponse,
  HealthcareFacilityInput,
  HealthcareFacilityListResponse,
  HealthcareFacilityResponse,
  HealthcareFacilityUpdateInput,
} from '../types/healthcare-facility';

// ============================================================
// BASE API
// ============================================================

const BASE_URL =
  '/api/admin/healthcare-facilities';

// ============================================================
// QUERY BUILDER
// ============================================================

function buildQuery(
  params: GetHealthcareFacilitiesParams = {},
): string {
  const query =
    new URLSearchParams();

  if (params.search) {
    query.set(
      'search',
      params.search,
    );
  }

  if (params.type) {
    query.set(
      'type',
      params.type,
    );
  }

  if (params.city) {
    query.set(
      'city',
      params.city,
    );
  }

  if (
    typeof params.active ===
    'boolean'
  ) {
    query.set(
      'active',
      String(params.active),
    );
  }

  if (
    typeof params.verified ===
    'boolean'
  ) {
    query.set(
      'verified',
      String(params.verified),
    );
  }

  if (
    typeof params.featured ===
    'boolean'
  ) {
    query.set(
      'featured',
      String(params.featured),
    );
  }

  if (
    typeof params.sponsored ===
    'boolean'
  ) {
    query.set(
      'sponsored',
      String(params.sponsored),
    );
  }

  if (
    typeof params.emergencyAvailable ===
    'boolean'
  ) {
    query.set(
      'emergencyAvailable',
      String(
        params.emergencyAvailable,
      ),
    );
  }

  if (
    typeof params.open24Hours ===
    'boolean'
  ) {
    query.set(
      'open24Hours',
      String(
        params.open24Hours,
      ),
    );
  }

  if (
    typeof params.page ===
    'number'
  ) {
    query.set(
      'page',
      String(params.page),
    );
  }

  if (
    typeof params.pageSize ===
    'number'
  ) {
    query.set(
      'pageSize',
      String(params.pageSize),
    );
  }

  if (params.sortBy) {
    query.set(
      'sortBy',
      params.sortBy,
    );
  }

  if (params.sortOrder) {
    query.set(
      'sortOrder',
      params.sortOrder,
    );
  }

  const value =
    query.toString();

  return value
    ? `?${value}`
    : '';
}

// ============================================================
// GET ALL FACILITIES
// ============================================================

export async function getHealthcareFacilities(
  params: GetHealthcareFacilitiesParams = {},
): Promise<HealthcareFacilityListResponse> {
  const query =
    buildQuery(params);

  const result =
    await adminFetch<
      HealthcareFacilityListResponse & {
        total?: number;
        page?: number;
        pageSize?: number;
        totalPages?: number;
      }
    >(
      `${BASE_URL}${query}`,
      {
        method: 'GET',
        cache: 'no-store',
      },
    );

  if (result.success === false) {
    throw new Error(
      result.message ??
        'Unable to load healthcare facilities.',
    );
  }

  return {
    success: true,
    data: Array.isArray(result.data)
      ? result.data
      : [],
    pagination: {
      page:
        result.pagination?.page ??
        result.page ??
        params.page ??
        1,
      pageSize:
        result.pagination?.pageSize ??
        result.pageSize ??
        params.pageSize ??
        20,
      total:
        result.pagination?.total ??
        result.total ??
        0,
      totalPages:
        result.pagination?.totalPages ??
        result.totalPages ??
        1,
    },
  };
}

// ============================================================
// GET FACILITY
// ============================================================

export async function getHealthcareFacility(
  facilityId: string,
): Promise<HealthcareFacility> {
  if (!facilityId) {
    throw new Error(
      'Facility ID is required.',
    );
  }

  const result =
    await adminFetch<HealthcareFacilityResponse>(
      `${BASE_URL}/${facilityId}`,
      {
        method: 'GET',
        cache: 'no-store',
      },
    );

  if (
    result.success === false ||
    !result.data
  ) {
    throw new Error(
      result.message ??
        'Unable to load healthcare facility.',
    );
  }

  return result.data;
}

// ============================================================
// CREATE
// ============================================================

export async function createHealthcareFacility(
  input: HealthcareFacilityInput,
): Promise<HealthcareFacility> {
  const result =
    await adminFetch<HealthcareFacilityResponse>(
      BASE_URL,
      {
        method: 'POST',
        body: JSON.stringify(
          input,
        ),
      },
    );

  return result.data;
}

// ============================================================
// UPDATE
// ============================================================

export async function updateHealthcareFacility(
  facilityId: string,
  input: HealthcareFacilityUpdateInput,
): Promise<HealthcareFacility> {
  const result =
    await adminFetch<HealthcareFacilityResponse>(
      `${BASE_URL}/${facilityId}`,
      {
        method: 'PATCH',
        body: JSON.stringify(
          input,
        ),
      },
    );

  return result.data;
}

// ============================================================
// DELETE / DEACTIVATE
// ============================================================

export async function deleteHealthcareFacility(
  facilityId: string,
): Promise<HealthcareFacilityActionResponse> {
  const result = await adminFetch<HealthcareFacilityActionResponse>(
    `${BASE_URL}/${facilityId}`,
    {
      method: 'DELETE',
    },
  );

  if (result?.success === false) {
    throw new Error(
      result.message ?? 'Unable to delete healthcare facility.',
    );
  }

  return result;
}

// ============================================================
// GENERIC TOGGLE
// ============================================================

async function toggleHealthcareFacilityField(
  facilityId: string,
  field:
    | 'isActive'
    | 'isVerified'
    | 'isFeatured'
    | 'isSponsored',
  currentValue: boolean,
): Promise<HealthcareFacility> {
  return updateHealthcareFacility(
    facilityId,
    {
      [field]: !currentValue,
    },
  );
}

// ============================================================
// STATUS
// ============================================================

export async function toggleHealthcareFacilityStatus(
  facility: HealthcareFacility,
): Promise<HealthcareFacility> {
  return toggleHealthcareFacilityField(
    facility.id,
    'isActive',
    facility.isActive,
  );
}

export async function toggleHealthcareFacilityVerification(
  facility: HealthcareFacility,
): Promise<HealthcareFacility> {
  return toggleHealthcareFacilityField(
    facility.id,
    'isVerified',
    facility.isVerified,
  );
}

export async function toggleHealthcareFacilityFeatured(
  facility: HealthcareFacility,
): Promise<HealthcareFacility> {
  return toggleHealthcareFacilityField(
    facility.id,
    'isFeatured',
    facility.isFeatured,
  );
}

export async function toggleHealthcareFacilitySponsored(
  facility: HealthcareFacility,
): Promise<HealthcareFacility> {
  return toggleHealthcareFacilityField(
    facility.id,
    'isSponsored',
    facility.isSponsored,
  );
}