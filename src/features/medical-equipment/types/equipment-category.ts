// ============================================================
// MEDICAL EQUIPMENT CATEGORY TYPES
// ============================================================

export type EquipmentCategory = {
  id: string;

  // ==========================================================
  // BASIC INFORMATION
  // ==========================================================

  name: string;

  slug: string;

  description?: string | null;

  // ==========================================================
  // MEDIA
  // ==========================================================

  imageUrl?: string | null;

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

  equipmentCount?: number;

  // ==========================================================
  // TIMESTAMPS
  // ==========================================================

  createdAt?: string | null;

  updatedAt?: string | null;
};

// ============================================================
// CREATE / UPDATE INPUT
// ============================================================

export type EquipmentCategoryInput = {
  name: string;

  slug: string;

  description?: string;

  imageUrl?: string;

  sortOrder?: number;

  isActive?: boolean;
};

// ============================================================
// LIST PARAMS
// ============================================================

export type GetEquipmentCategoriesParams = {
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

export type EquipmentCategoryPagination = {
  page: number;

  pageSize: number;

  total: number;

  totalPages: number;
};

// ============================================================
// LIST RESPONSE
// ============================================================

export type EquipmentCategoryListResponse = {
  success: boolean;

  data: EquipmentCategory[];

  pagination: EquipmentCategoryPagination;

  message?: string;
};

// ============================================================
// SINGLE RESPONSE
// ============================================================

export type EquipmentCategoryResponse = {
  success: boolean;

  data: EquipmentCategory;

  message?: string;
};

// ============================================================
// ACTION RESPONSE
// ============================================================

export type EquipmentCategoryActionResponse = {
  success: boolean;

  message?: string;
};