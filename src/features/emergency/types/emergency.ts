// ============================================================
// EMERGENCY TYPES
// ============================================================

export type EmergencyContact = {
  id: string;

  // ============================================================
  // BASIC INFORMATION
  // ============================================================

  name: string;

  description?: string | null;

  icon: string;

  imageUrl?: string | null;

  // ============================================================
  // CATEGORY
  // ============================================================

  categoryId: string;

  categoryName?: string | null;

  // ============================================================
  // CONTACT INFORMATION
  // ============================================================

  phoneNumber: string;

  alternatePhoneNumber?: string | null;

  // ============================================================
  // LOCATION / WEB
  // ============================================================

  address?: string | null;

  websiteUrl?: string | null;

  // ============================================================
  // AVAILABILITY
  // ============================================================

  available24x7: boolean;

  // ============================================================
  // ADMIN
  // ============================================================

  isActive: boolean;

  isFeatured: boolean;

  priority: number;

  // ============================================================
  // TIMESTAMPS
  // ============================================================

  createdAt?: string | null;

  updatedAt?: string | null;
};

// ============================================================
// LIST RESPONSE
// ============================================================

export type EmergencyContactListResponse = {
  items: EmergencyContact[];

  total: number;

  page: number;

  pageSize: number;

  totalPages: number;
};

// ============================================================
// LIST PARAMS
// ============================================================

export type GetEmergencyContactsParams = {
  search?: string;

  categoryId?: string;

  active?: boolean;

  featured?: boolean;

  available24x7?: boolean;

  page?: number;
};

// ============================================================
// CREATE / UPDATE INPUT
// ============================================================

export type EmergencyContactInput = {
  name: string;

  description?: string;

  icon?: string;

  imageUrl?: string;

  categoryId: string;

  phoneNumber: string;

  alternatePhoneNumber?: string;

  address?: string;

  websiteUrl?: string;

  available24x7?: boolean;

  isActive?: boolean;

  isFeatured?: boolean;

  priority?: number;
};

// ============================================================
// CATEGORY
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
// CATEGORY LIST RESPONSE
// ============================================================

export type EmergencyCategoryListResponse = {
  items: EmergencyCategory[];

  total: number;

  page: number;

  pageSize: number;

  totalPages: number;
};

// ============================================================
// CATEGORY PARAMS
// ============================================================

export type GetEmergencyCategoriesParams = {
  search?: string;

  active?: boolean;

  page?: number;
};