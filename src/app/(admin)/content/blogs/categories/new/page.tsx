import Link from "next/link";
import { ArrowLeft, Tags } from "lucide-react";

import { BlogCategoryForm } from "@/features/blogs/categories/components/blog-category-form";

export default function NewBlogCategoryPage() {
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
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <Tags size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Add blog category
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Name, image, and status for grouping blog articles.
              </p>
            </div>
          </div>
        </div>
        <BlogCategoryForm />
      </div>
    </div>
  );
}
