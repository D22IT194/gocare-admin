// ============================================================
// MEDICAL EQUIPMENT TYPES
// ============================================================

export type MedicalEquipment = {
  id: string;

  // ==========================================================
  // BASIC INFORMATION
  // ==========================================================

  name: string;

  category: string;

  brand?: string | null;

  description: string;

  // ==========================================================
  // CONTENT
  // ==========================================================

  features: string[];

  usageInstructions: string[];

  considerations: string[];

  // ==========================================================
  // MEDIA
  // ==========================================================

  imageUrl?: string | null;

  affiliateUrl?: string | null;

  affiliateLabel?: string | null;

  // ==========================================================
  // PUBLISHING
  // ==========================================================

  isFeatured: boolean;

  isSponsored: boolean;

  isActive: boolean;

  // ==========================================================
  // ANALYTICS
  // ==========================================================

  viewCount: number;

  // ==========================================================
  // TIMESTAMPS
  // ==========================================================

  createdAt?: string | null;

  updatedAt?: string | null;
};

// ============================================================
// CREATE / UPDATE INPUT
// ============================================================

export type MedicalEquipmentInput = {
  name: string;

  category: string;

  brand?: string;

  description: string;

  features: string[];

  usageInstructions: string[];

  considerations: string[];

  imageUrl?: string;

  affiliateUrl?: string;

  affiliateLabel?: string;

  isFeatured?: boolean;

  isSponsored?: boolean;

  isActive?: boolean;
};

// ============================================================
// LIST PARAMS
// ============================================================

export type GetMedicalEquipmentParams = {
  search?: string;

  category?: string;

  active?: boolean | string;

  featured?: boolean;

  sponsored?: boolean;

  page?: number;

  pageSize?: number;

  sortBy?:
    | 'name'
    | 'createdAt'
    | 'updatedAt'
    | 'viewCount';

  sortOrder?: 'asc' | 'desc';
};

// ============================================================
// PAGINATION
// ============================================================

export type MedicalEquipmentPagination = {
  page: number;

  pageSize: number;

  total: number;

  totalPages: number;
};

// ============================================================
// LIST RESPONSE
// ============================================================

export type MedicalEquipmentListResponse = {
  success: boolean;

  data: MedicalEquipment[];

  pagination: MedicalEquipmentPagination;

  message?: string;
};

// ============================================================
// SINGLE RESPONSE
// ============================================================

export type MedicalEquipmentResponse = {
  success: boolean;

  data: MedicalEquipment;

  message?: string;
};

// ============================================================
// DELETE / ACTION RESPONSE
// ============================================================

export type MedicalEquipmentActionResponse = {
  success: boolean;

  message?: string;
};