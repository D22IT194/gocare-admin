import {
  ArrowLeft,
} from "lucide-react";

import Link from "next/link";

import {
  CategoryForm,
} from "@/features/medicines/categories/components/category-form";

export default function NewMedicineCategoryPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <Link
            href="/medicines/categories"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} />

            Back to Categories
          </Link>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Add medicine category
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Name, image, and display settings for this category.
          </p>
        </div>

        <CategoryForm />
      </div>
    </div>
  );
}