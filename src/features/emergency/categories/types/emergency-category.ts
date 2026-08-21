// ============================================================
// EMERGENCY CATEGORY
// ============================================================

export type EmergencyCategory = {
  id: string;

  name: string;

  slug: string;

  description?: string | null;

  icon?: string | null;

  imageUrl?: string | null;

  color?: string | null;

  priority?: number;

  isActive: boolean;

  createdAt?: string | null;

  updatedAt?: string | null;
};

// ============================================================
// LIST RESPONSE
// ============================================================

export type EmergencyCategoryListResponse = {
  items: EmergencyCategory[];

  total: number;

  page: number;

  pageSize: number;

  totalPages: number;
};

// ============================================================
// PARAMS
// ============================================================

export type GetEmergencyCategoriesParams = {
  search?: string;

  active?: boolean;

  page?: number;
};