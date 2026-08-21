import { adminFetch } from "@/lib/api/admin-fetch";

import type {
  BlogCategory,
  BlogCategoryListResponse,
  GetBlogCategoriesParams,
} from "../types/blog-category";

import type {
  BlogCategoryFormValues,
} from "../schemas/blog-category-schema";

// ============================================================
// API RESPONSE
// ============================================================

type BlogCategoryApiResponse = {
  success: boolean;

  data: BlogCategory[];

  total: number;

  page: number;

  pageSize: number;

  totalPages?: number;

  message?: string;
};

// ============================================================
// GET BLOG CATEGORIES
// ============================================================

export async function getBlogCategories(
  params?: GetBlogCategoriesParams,
): Promise<BlogCategoryListResponse> {
  const searchParams =
    new URLSearchParams();

  // SEARCH
  if (
    params?.search?.trim()
  ) {
    searchParams.set(
      "search",
      params.search.trim(),
    );
  }

  // ACTIVE
  if (
    params?.active !==
    undefined
  ) {
    searchParams.set(
      "active",
      String(params.active),
    );
  }

  // PAGE
  if (params?.page) {
    searchParams.set(
      "page",
      String(params.page),
    );
  }

  // PAGE SIZE
  if (params?.pageSize) {
    searchParams.set(
      "pageSize",
      String(params.pageSize),
    );
  }

  const query =
    searchParams.toString();

  const url = query
    ? `/api/admin/blog-categories?${query}`
    : "/api/admin/blog-categories";

  const response =
    await adminFetch<BlogCategoryApiResponse>(
      url,
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        "Unable to load blog categories.",
    );
  }

  const total =
    Number(response.total) || 0;

  const page =
    Number(response.page) || 1;

  const pageSize =
    Number(response.pageSize) || 20;

  const totalPages =
    Number(response.totalPages) ||
    Math.ceil(
      total / pageSize,
    );

  return {
    success: true,

    data: Array.isArray(
      response.data,
    )
      ? response.data
      : [],

    total,

    page,

    pageSize,

    totalPages,

    message:
      response.message,
  };
}

// ============================================================
// GET ACTIVE BLOG CATEGORIES
// ============================================================

export async function getActiveBlogCategories(): Promise<
  BlogCategory[]
> {
  const response =
    await getBlogCategories({
      active: true,

      page: 1,

      pageSize: 100,
    });

  return response.data;
}

// ============================================================
// GET SINGLE BLOG CATEGORY
// ============================================================

export async function getBlogCategory(
  categoryId: string,
): Promise<BlogCategory> {
  const response =
    await adminFetch<{
      success: boolean;

      data: BlogCategory;

      message?: string;
    }>(
      `/api/admin/blog-categories/${categoryId}`,
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        "Unable to load blog category.",
    );
  }

  return response.data;
}

// ============================================================
// CREATE BLOG CATEGORY
// ============================================================

export async function createBlogCategory(
  data: BlogCategoryFormValues,
): Promise<BlogCategory> {
  const response =
    await adminFetch<{
      success: boolean;

      data: BlogCategory;

      message?: string;
    }>(
      "/api/admin/blog-categories",
      {
        method: "POST",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify(
          data,
        ),
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        "Unable to create blog category.",
    );
  }

  return response.data;
}

// ============================================================
// UPDATE BLOG CATEGORY
// ============================================================

export async function updateBlogCategory(
  categoryId: string,
  data: Partial<BlogCategoryFormValues>,
): Promise<BlogCategory> {
  const response =
    await adminFetch<{
      success: boolean;

      data: BlogCategory;

      message?: string;
    }>(
      `/api/admin/blog-categories/${categoryId}`,
      {
        method: "PATCH",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify(
          data,
        ),
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        "Unable to update blog category.",
    );
  }

  return response.data;
}

// ============================================================
// DEACTIVATE BLOG CATEGORY
// ============================================================

export async function deactivateBlogCategory(
  categoryId: string,
): Promise<void> {
  const response = await adminFetch<{
    success: boolean;
    message?: string;
  }>(`/api/admin/blog-categories/${categoryId}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      isActive: false,
    }),
  });

  if (!response.success) {
    throw new Error(
      response.message ?? "Unable to deactivate blog category.",
    );
  }
}

export async function deleteBlogCategory(categoryId: string): Promise<void> {
  if (!categoryId?.trim()) {
    throw new Error("Category ID is required.");
  }

  const response = await adminFetch<{
    success: boolean;
    message?: string;
  }>(`/api/admin/blog-categories/${categoryId}`, {
    method: "DELETE",
  });

  if (!response.success) {
    throw new Error(response.message ?? "Unable to delete blog category.");
  }
}

// ============================================================
// ACTIVATE BLOG CATEGORY
// ============================================================

export async function activateBlogCategory(
  categoryId: string,
): Promise<void> {
  const response =
    await adminFetch<{
      success: boolean;

      message?: string;
    }>(
      `/api/admin/blog-categories/${categoryId}`,
      {
        method: "PATCH",

        headers: {
          "Content-Type":
            "application/json",
        },

        body: JSON.stringify({
          isActive: true,
        }),
      },
    );

  if (!response.success) {
    throw new Error(
      response.message ??
        "Unable to activate blog category.",
    );
  }
}