"use client";

import {
  use,
} from "react";

import Link from "next/link";

import {
  ArrowLeft,
} from "lucide-react";

import {
  useQuery,
} from "@tanstack/react-query";

import { AdminPageSkeleton } from "@/components/common/skeleton";
import {
  CategoryForm,
} from "@/features/medicines/categories/components/category-form";

import {
  getMedicineCategory,
} from "@/features/medicines/categories/services/medicine-category-service";

type PageProps = {
  params: Promise<{
    categoryId: string;
  }>;
};

export default function EditMedicineCategoryPage({
  params,
}: PageProps) {
  const {
    categoryId,
  } = use(params);

  const {
    data: category,
    isLoading,
    isError,
  } = useQuery({
    queryKey: [
      "medicine-category",
      categoryId,
    ],

    queryFn: () =>
      getMedicineCategory(
        categoryId,
      ),

    enabled:
      Boolean(categoryId),
  });

  if (isLoading) {
    return <AdminPageSkeleton variant="form" />;
  }

  if (
    isError ||
    !category
  ) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <h2 className="font-semibold text-red-800">
              Unable to load category
            </h2>

            <p className="mt-1 text-sm text-red-600">
              The medicine category could not be loaded.
            </p>

            <Link
              href="/medicines/categories"
              className="mt-4 inline-flex text-sm font-medium text-red-700 hover:underline"
            >
              Back to categories
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <Link
            href="/medicines/categories"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft
              size={16}
            />

            Back to Categories
          </Link>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Edit medicine category
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Update details and image for {category.name}.
          </p>
        </div>

        <CategoryForm
          category={category}
        />
      </div>
    </div>
  );
}