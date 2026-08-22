'use client';

import {
  ArrowLeft,
  Edit3,
} from 'lucide-react';

import Link from 'next/link';

import {
  useParams,
  useRouter,
} from 'next/navigation';

import { AdminPageSkeleton } from '@/components/common/skeleton';
import { useDialog } from '@/components/providers/dialog-provider';
import { toast } from 'sonner';

import {
  EquipmentCategoryForm,
} from '@/features/medical-equipment/components/equipment-category-form';

import {
  useEquipmentCategory,
} from '@/features/medical-equipment/hooks/use-equipment-category';

import {
  updateEquipmentCategory,
} from '@/features/medical-equipment/services/equipment-category-service';

import type {
  EquipmentCategoryFormValues,
} from '@/features/medical-equipment/schemas/equipment-category-schema';

export default function EditEquipmentCategoryPage() {
  const { alert } = useDialog();
  const params =
    useParams<{
      categoryId: string;
    }>();

  const router = useRouter();

  const categoryId =
    params.categoryId;

  const {
    category,
    loading,
    error,
  } = useEquipmentCategory(
    categoryId,
  );

  const handleSubmit = async (
    values: EquipmentCategoryFormValues,
  ) => {
    try {
      await updateEquipmentCategory(
        categoryId,
        values,
      );

      toast.success('Equipment category updated successfully.');

      router.push(
        `/medical-equipment/categories/${categoryId}`,
      );

      router.refresh();
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Unable to update category.';
      toast.error(msg);
      await alert({
        title: 'Unable to update category',
        description: msg,
        variant: 'danger',
      });
    }
  };

  if (loading) {
    return <AdminPageSkeleton variant="form" />;
  }

  if (
    error ||
    !category
  ) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl">
          <Link
            href="/medical-equipment/categories"
            className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <ArrowLeft size={16} />

            Back to Categories
          </Link>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
            {error ||
              'Category not found.'}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">

        {/* HEADER */}

        <div className="mb-6">
          <Link
            href={`/medical-equipment/categories/${categoryId}`}
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} />

            Back to Category
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Edit3 size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Edit Equipment Category
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Update{' '}
                <span className="font-semibold text-slate-700">
                  {category.name}
                </span>
                .
              </p>
            </div>
          </div>
        </div>

        {/* FORM */}

        <EquipmentCategoryForm
          mode="edit"
          initialData={
            category
          }
          onSubmit={
            handleSubmit
          }
          onCancel={() =>
            router.push(
              `/medical-equipment/categories/${categoryId}`,
            )
          }
        />
      </div>
    </div>
  );
}