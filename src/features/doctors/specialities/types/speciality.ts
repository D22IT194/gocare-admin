// ============================================================
// DOCTOR SPECIALITY TYPES
// ============================================================

export type DoctorSpeciality = {
  // ==========================================================
  // ID
  // ==========================================================

  id: string;

  // ==========================================================
  // BASIC INFORMATION
  // ==========================================================

  name: string;

  icon: string;

  // ==========================================================
  // ORDERING
  // ==========================================================

  sortOrder: number;

  // ==========================================================
  // STATUS
  // ==========================================================

  isActive: boolean;

  // ==========================================================
  // ANALYTICS
  // ==========================================================

  doctorCount?: number;

  // ==========================================================
  // TIMESTAMPS
  // ==========================================================

  createdAt?: string | null;

  updatedAt?: string | null;
};

// ============================================================
// CREATE / UPDATE INPUT
// ============================================================

export type DoctorSpecialityInput = {
  name: string;

  icon?: string;

  sortOrder?: number;

  isActive?: boolean;
};

// ============================================================
// LIST PARAMS
// ============================================================

export type GetDoctorSpecialitiesParams = {
  search?: string;

  active?: boolean;

  page?: number;

  pageSize?: number;

  sortBy?:
    | 'name'
    | 'sortOrder'
    | 'createdAt'
    | 'updatedAt';

  sortOrder?: 'asc' | 'desc';
};

// ============================================================
// PAGINATION
// ============================================================

export type DoctorSpecialityPagination = {
  page: number;

  pageSize: number;

  total: number;

  totalPages: number;
};

// ============================================================
// LIST RESPONSE
// ============================================================

export type DoctorSpecialityListResponse = {
  success: boolean;

  data: DoctorSpeciality[];

  pagination: DoctorSpecialityPagination;

  message?: string;
};

// ============================================================
// SINGLE RESPONSE
// ============================================================

export type DoctorSpecialityResponse = {
  success: boolean;

  data: DoctorSpeciality;

  message?: string;
};

// ============================================================
// ACTION RESPONSE
// ============================================================

export type DoctorSpecialityActionResponse = {
  success: boolean;

  message?: string;
};