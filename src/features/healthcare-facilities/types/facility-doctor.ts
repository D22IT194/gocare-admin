// ============================================================
// FACILITY DOCTOR ASSIGNMENT
// ============================================================

export type FacilityDoctor = {
  // ==========================================================
  // IDENTIFIERS
  // ==========================================================

  assignmentId: string;

  facilityId: string;

  doctorId: string;

  // ==========================================================
  // DOCTOR INFORMATION
  // ==========================================================

  doctorName: string;

  doctorImageUrl: string;

  specialityId: string;

  specialityName: string;

  qualification: string;

  experienceYears: number;

  // ==========================================================
  // FACILITY ORGANIZATION
  // ==========================================================

  departmentId: string | null;

  departmentName: string | null;

  // ==========================================================
  // FACILITY DISPLAY
  // ==========================================================

  displayOrder: number;

  // ==========================================================
  // STATUS
  // ==========================================================

  isActive: boolean;

  // ==========================================================
  // PROMOTION
  // ==========================================================

  isFeatured: boolean;

  isSponsored: boolean;

  promotionLabel: string | null;

  promotionStartDate: string | null;

  promotionEndDate: string | null;

  // ==========================================================
  // AUDIT
  // ==========================================================

  createdAt: string | null;

  updatedAt: string | null;
};

// ============================================================
// API RESPONSE
// ============================================================

export type FacilityDoctorResponse = {
  success: boolean;

  data: FacilityDoctor;

  message?: string;
};

export type FacilityDoctorsResponse = {
  success: boolean;

  data: FacilityDoctor[];

  message?: string;
};

// ============================================================
// ASSIGN
// ============================================================

export type AssignFacilityDoctorInput = {
  doctorId: string;

  specialityId?: string | null;

  departmentId?: string | null;

  displayOrder?: number;

  isActive?: boolean;

  isFeatured?: boolean;

  isSponsored?: boolean;

  promotionLabel?: string | null;

  promotionStartDate?: string | null;

  promotionEndDate?: string | null;
};

// ============================================================
// UPDATE
// ============================================================

export type UpdateFacilityDoctorInput = {
  specialityId?: string | null;

  departmentId?: string | null;

  displayOrder?: number;

  isActive?: boolean;

  isFeatured?: boolean;

  isSponsored?: boolean;

  promotionLabel?: string | null;

  promotionStartDate?: string | null;

  promotionEndDate?: string | null;
};

// Backward-compatible aliases if other existing files
// still import these names.

export type FacilityDoctorInput =
  AssignFacilityDoctorInput;

export type FacilityDoctorUpdateInput =
  UpdateFacilityDoctorInput;