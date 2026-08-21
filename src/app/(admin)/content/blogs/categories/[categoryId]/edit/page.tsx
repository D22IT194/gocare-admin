"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  ArrowLeft,
} from "lucide-react";

import {
  useParams,
} from "next/navigation";

import { AdminPageSkeleton } from "@/components/common/skeleton";
import {
  BlogCategoryForm,
} from "@/features/blogs/categories/components/blog-category-form";

import {
  getBlogCategory,
} from "@/features/blogs/categories/services/blog-category-service";

import type {
  BlogCategory,
} from "@/features/blogs/categories/types/blog-category";

export default function EditBlogCategoryPage() {
  const params =
    useParams();

  const categoryId =
    typeof params.categoryId ===
    "string"
      ? params.categoryId
      : "";

  const [
    category,
    setCategory,
  ] =
    useState<BlogCategory | null>(
      null,
    );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] =
    useState<string | null>(
      null,
    );

  useEffect(() => {
    if (!categoryId) {
      setError(
        "Blog category ID is required.",
      );

      setLoading(false);

      return;
    }

    let cancelled =
      false;

    async function loadCategory() {
      try {
        setLoading(true);

        setError(null);

        const data =
          await getBlogCategory(
            categoryId,
          );

        if (
          cancelled
        ) {
          return;
        }

        setCategory(
          data,
        );
      } catch (error) {
        console.error(
          "Failed to load blog category:",
          error,
        );

        if (
          !cancelled
        ) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load blog category.",
          );
        }
      } finally {
        if (
          !cancelled
        ) {
          setLoading(false);
        }
      }
    }

    loadCategory();

    return () => {
      cancelled = true;
    };
  }, [
    categoryId,
  ]);

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return <AdminPageSkeleton variant="form" />;
  }

  // ==========================================================
  // ERROR
  // ==========================================================

  if (
    error ||
    !category
  ) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <h1 className="text-lg font-semibold text-red-800">
              Unable to load blog category
            </h1>

            <p className="mt-2 text-sm text-red-600">
              {error ??
                "Blog category not found."}
            </p>

            <Link
              href="/content/blogs/categories"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <ArrowLeft
                size={16}
              />

              Back to blog categories
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // PAGE
  // ==========================================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6">
            <Link
              href="/content/blogs/categories"
              className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft size={16} />
              Back to blog categories
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Edit blog category
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Update details and image for this category.
            </p>
          </div>

          <BlogCategoryForm category={category} />
        </div>
    </div>
  );
}