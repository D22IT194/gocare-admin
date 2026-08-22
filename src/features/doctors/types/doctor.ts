export type DoctorFacilitySummary = {
  id: string;
  name: string;
  city: string;
  type: string;
  typeName?: string;
};

// ============================================================
// DOCTOR TYPES
// ============================================================

export type Doctor = {
  // ==========================================================
  // ID
  // ==========================================================

  id: string;

  // ==========================================================
  // BASIC INFORMATION
  // ==========================================================

  name: string;

  specialityId: string;

  specialityName: string;

  qualification: string;

  experienceYears: number;

  about: string;

  // ==========================================================
  // CONTACT
  // ==========================================================

  profileImageUrl?: string | null;

  phone: string;

  // ==========================================================
  // CLINIC
  // ==========================================================

  clinicName: string;

  clinicAddress: string;

  latitude: number;

  longitude: number;

  // ==========================================================
  // REPUTATION
  // ==========================================================

  rating: number;

  reviewCount: number;

  // ==========================================================
  // CONSULTATION
  // ==========================================================

  consultationFee: number;

  // ==========================================================
  // VERIFICATION / VISIBILITY
  // ==========================================================

  isVerified: boolean;

  isFeatured: boolean;

  isSponsored: boolean;

  isActive: boolean;

  // ==========================================================
  // FACILITIES
  // ==========================================================

  facilityIds: string[];

  facilities?: DoctorFacilitySummary[];

  // ==========================================================
  // TIMESTAMPS
  // ==========================================================

  createdAt?: string | null;

  updatedAt?: string | null;
};

// ============================================================
// CREATE INPUT
// ============================================================

export type DoctorInput = {
  name: string;

  specialityId: string;

  specialityName: string;

  qualification: string;

  experienceYears: number;

  about: string;

  profileImageUrl?: string;

  phone: string;

  clinicName: string;

  clinicAddress: string;

  latitude: number;

  longitude: number;

  consultationFee: number;

  facilityIds: string[];

  isVerified?: boolean;

  isFeatured?: boolean;

  isSponsored?: boolean;

  isActive?: boolean;
};

// ============================================================
// UPDATE INPUT
// ============================================================

export type DoctorUpdateInput =
  Partial<DoctorInput>;

// ============================================================
// LIST PARAMS
// ============================================================

export type GetDoctorsParams = {
  search?: string;

  specialityId?: string;

  active?: boolean | string;

  verified?: boolean;

  featured?: boolean;

  sponsored?: boolean;

  page?: number;

  pageSize?: number;

  sortBy?:
    | 'name'
    | 'experienceYears'
    | 'rating'
    | 'reviewCount'
    | 'consultationFee'
    | 'createdAt'
    | 'updatedAt';

  sortOrder?: 'asc' | 'desc';
};

// ============================================================
// PAGINATION
// ============================================================

export type DoctorPagination = {
  page: number;

  pageSize: number;

  total: number;

  totalPages: number;
};

// ============================================================
// LIST RESPONSE
// ============================================================

export type DoctorListResponse = {
  success: boolean;

  data: Doctor[];

  pagination: DoctorPagination;

  message?: string;
};

// ============================================================
// SINGLE RESPONSE
// ============================================================

export type DoctorResponse = {
  success: boolean;

  data: Doctor;

  message?: string;
};

// ============================================================
// ACTION RESPONSE
// ============================================================

export type DoctorActionResponse = {
  success: boolean;

  message?: string;
};