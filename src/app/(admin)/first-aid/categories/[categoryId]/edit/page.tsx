"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { AdminPageSkeleton } from "@/components/common/skeleton";

import { FirstAidCategoryForm } from "@/features/first-aid/categories/components/first-aid-category-form";

import {
  getFirstAidCategory,
} from "@/features/first-aid/categories/services/first-aid-category-service";

import type {
  FirstAidCategory,
} from "@/features/first-aid/categories/types/first-aid-category";

export default function EditFirstAidCategoryPage() {
  const params = useParams();

  const categoryId =
    typeof params.categoryId === "string"
      ? params.categoryId
      : "";

  const [category, setCategory] =
    useState<FirstAidCategory | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!categoryId) {
      setError("Category ID is missing.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadCategory() {
      try {
        setLoading(true);
        setError(null);

        const data =
          await getFirstAidCategory(
            categoryId,
          );

        if (!cancelled) {
          setCategory(data);
        }
      } catch (error) {
        console.error(
          "Failed to load first aid category:",
          error,
        );

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load first aid category.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCategory();

    return () => {
      cancelled = true;
    };
  }, [categoryId]);

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return <AdminPageSkeleton variant="form" />;
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (error || !category) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">

          <div className="mb-6">
            <Link
              href="/first-aid/categories"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft size={16} />

              Back to categories
            </Link>
          </div>

          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <h2 className="text-lg font-semibold text-red-800">
              Unable to load category
            </h2>

            <p className="mt-2 text-sm text-red-700">
              {error ??
                "First Aid category was not found."}
            </p>
          </div>

        </div>
      </div>
    );
  }

  // ============================================================
  // PAGE
  // ============================================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <Link
            href="/first-aid/categories"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to categories
          </Link>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Edit first aid category
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Update details and image for this category.
          </p>
        </div>

        {/* FORM */}

        <FirstAidCategoryForm
          category={category}
        />

      </div>
    </div>
  );
}