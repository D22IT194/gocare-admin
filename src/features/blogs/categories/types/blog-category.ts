// ============================================================
// BLOG CATEGORY TYPES
// ============================================================

export type BlogCategory = {
  id: string;

  name: string;

  slug: string;

  description?: string | null;

  imageUrl?: string | null;

  isActive: boolean;

  createdAt?: string | null;

  updatedAt?: string | null;
};

// ============================================================
// LIST RESPONSE
// ============================================================

export type BlogCategoryListResponse = {
  success: boolean;

  data: BlogCategory[];

  total: number;

  page: number;

  pageSize: number;

  totalPages: number;

  message?: string;
};

// ============================================================
// LIST PARAMS
// ============================================================

export type GetBlogCategoriesParams = {
  search?: string;

  active?: boolean;

  page?: number;

  pageSize?: number;
};

// ============================================================
// CREATE / UPDATE INPUT
// ============================================================

export type BlogCategoryInput = {
  name: string;

  slug: string;

  description?: string;

  imageUrl?: string;

  isActive?: boolean;
};