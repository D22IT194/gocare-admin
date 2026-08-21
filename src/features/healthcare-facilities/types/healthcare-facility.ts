// ============================================================
// HEALTHCARE FACILITY TYPE
// ============================================================

export type HealthcareFacilityType = string;

// ============================================================
// DEPARTMENT
// ============================================================

export type HealthcareDepartment = {
  id: string;

  name: string;

  description?: string;

  isActive: boolean;

  doctorIds: string[];

  createdAt?: string;

  updatedAt?: string;
};

// ============================================================
// HEALTHCARE FACILITY
// ============================================================

export type HealthcareFacility = {
  id: string;

  name: string;

  type: HealthcareFacilityType;

  typeId?: string;

  typeName?: string;

  description: string;

  address: string;

  city: string;

  phone: string;

  email?: string;

  website?: string;

  latitude: number;

  longitude: number;

  logoUrl?: string;

  coverImageUrl?: string;

  rating: number;

  reviewCount: number;

  isVerified: boolean;

  isSponsored: boolean;

  isFeatured: boolean;

  isEmergencyAvailable: boolean;

  isOpen24Hours: boolean;

  isActive: boolean;

  specialities: string[];

  doctorCount: number;

  departmentCount: number;

  doctorIds: string[];

  departmentIds: string[];

  departments?: HealthcareDepartment[];

  createdAt?: string;

  updatedAt?: string;
};

// ============================================================
// CREATE INPUT
// ============================================================

export type HealthcareFacilityInput = {
  name: string;

  type: HealthcareFacilityType;

  typeId?: string;

  typeName?: string;

  description: string;

  phone: string;

  email?: string;

  website?: string;

  address: string;

  city: string;

  latitude: number;

  longitude: number;

  logoUrl?: string;

  coverImageUrl?: string;

  specialities?: string[];

  departmentCount?: number;

  doctorIds?: string[];

  departmentIds?: string[];

  isActive?: boolean;

  isVerified?: boolean;

  isFeatured?: boolean;

  isSponsored?: boolean;

  isEmergencyAvailable?: boolean;

  isOpen24Hours?: boolean;
};

// ============================================================
// UPDATE INPUT
// ============================================================

export type HealthcareFacilityUpdateInput =
  Partial<HealthcareFacilityInput>;

// ============================================================
// API RESPONSE
// ============================================================

export type HealthcareFacilityResponse = {
  success: boolean;

  data: HealthcareFacility;

  message?: string;
};

export type HealthcareFacilityListResponse = {
  success: boolean;

  data: HealthcareFacility[];

  pagination: {
    page: number;

    pageSize: number;

    total: number;

    totalPages: number;
  };

  message?: string;
};

// ============================================================
// ACTION RESPONSE
// ============================================================

export type HealthcareFacilityActionResponse = {
  success: boolean;

  message?: string;
};

// ============================================================
// LIST PARAMS
// ============================================================

export type GetHealthcareFacilitiesParams = {
  search?: string;

  type?: HealthcareFacilityType;

  city?: string;

  active?: boolean;

  verified?: boolean;

  featured?: boolean;

  sponsored?: boolean;

  emergencyAvailable?: boolean;

  open24Hours?: boolean;

  page?: number;

  pageSize?: number;

  sortBy?: string;

  sortOrder?: 'asc' | 'desc';
};

// ============================================================
// FACILITY TYPE LABEL
// ============================================================

export function getFacilityTypeLabel(
  type: HealthcareFacilityType,
  typeName?: string,
): string {
  if (typeName?.trim()) {
    return typeName;
  }

  if (!type) {
    return 'Healthcare Facility';
  }

  return type
    .replace(/[-_]/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (character) => character.toUpperCase());
}