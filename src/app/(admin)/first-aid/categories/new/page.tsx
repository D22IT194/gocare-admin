import Link from "next/link";
import { ArrowLeft, HeartPulse } from "lucide-react";

import { FirstAidCategoryForm } from "@/features/first-aid/categories/components/first-aid-category-form";

export default function NewFirstAidCategoryPage() {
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

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <HeartPulse size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Add first aid category
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Name, image, and appearance for first aid guide groups.
              </p>
            </div>
          </div>
        </div>

        <FirstAidCategoryForm />
      </div>
    </div>
  );
}
