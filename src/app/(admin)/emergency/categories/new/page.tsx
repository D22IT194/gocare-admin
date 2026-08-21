import { ArrowLeft, Siren } from "lucide-react";
import Link from "next/link";

import { EmergencyCategoryForm } from "@/features/emergency/categories/components/emergency-category-form";

export default function NewEmergencyCategoryPage() {
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6">
          <Link
            href="/emergency/categories"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} />
            Back to categories
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <Siren size={22} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Add emergency category
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Name, image, and appearance for emergency contact groups.
              </p>
            </div>
          </div>
        </div>

        <EmergencyCategoryForm />
      </div>
    </div>
  );
}
