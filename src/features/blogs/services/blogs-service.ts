import { adminFetch } from '@/lib/api/admin-fetch';

import type {
  Blog,
  BlogListResponse,
} from '../types/blog';

import type {
  BlogFormValues,
} from '../schemas/blog-schema';

// ============================================================
// GET BLOGS
// ============================================================

export async function getBlogs(
  params?: {
    search?: string;
    category?: string;
    featured?: boolean;
    sponsored?: boolean;
    status?: string;
  },
): Promise<BlogListResponse> {
  const searchParams =
    new URLSearchParams();

  if (params?.search) {
    searchParams.set(
      'search',
      params.search,
    );
  }

  if (params?.category) {
    searchParams.set(
      'category',
      params.category,
    );
  }

  if (params?.status) {
    searchParams.set(
      'status',
      params.status,
    );
  }

  if (params?.featured) {
    searchParams.set(
      'featured',
      'true',
    );
  }

  if (params?.sponsored) {
    searchParams.set(
      'sponsored',
      'true',
    );
  }

  const query =
    searchParams.toString();

  const url = query
    ? `/api/admin/blogs?${query}`
    : '/api/admin/blogs';

  return adminFetch<BlogListResponse>(
    url,
  );
}

// ============================================================
// GET SINGLE BLOG
// ============================================================

export async function getBlog(
  blogId: string,
): Promise<Blog> {
  const response =
    await adminFetch<{
      success: boolean;
      data: Blog;
      message?: string;
    }>(
      `/api/admin/blogs/${blogId}`,
    );

  if (!response?.success || !response.data) {
    throw new Error(response?.message ?? "Unable to load blog.");
  }

  return response.data;
}

// ============================================================
// CREATE BLOG
// ============================================================

export async function createBlog(
  values: BlogFormValues,
): Promise<Blog> {
  const response =
    await adminFetch<{
      success: boolean;
      data: Blog;
    }>(
      '/api/admin/blogs',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...values,
          imageUrl: values.imageUrl || values.imageUrls?.[0] || '',
          imageUrls: values.imageUrls ?? [],
          videoUrl: values.videoUrl || values.videos?.[0]?.url || null,
          videos: values.videos ?? [],
        }),
      },
    );

  return response.data;
}

export async function updateBlog(
  blogId: string,
  values: BlogFormValues,
): Promise<Blog> {
  const response =
    await adminFetch<{
      success: boolean;
      data: Blog;
    }>(
      `/api/admin/blogs/${blogId}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...values,
          imageUrl: values.imageUrl || values.imageUrls?.[0] || "",
          imageUrls: values.imageUrls ?? [],
          videoUrl: values.videoUrl || values.videos?.[0]?.url || null,
          videos: values.videos ?? [],
        }),
      },
    );

  if (!response?.success) {
    throw new Error(
      (response as { message?: string })?.message ?? "Unable to update blog.",
    );
  }

  return response.data;
}

// ============================================================
// DELETE BLOG
// ============================================================

export async function deleteBlog(
  blogId: string,
): Promise<void> {
  await adminFetch(
    `/api/admin/blogs/${blogId}`,
    {
      method: 'DELETE',
    },
  );
}