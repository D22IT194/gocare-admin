'use client';

import {
  ArrowLeft,
  Tags,
} from 'lucide-react';

import Link from 'next/link';

import {
  useRouter,
} from 'next/navigation';

import { useDialog } from '@/components/providers/dialog-provider';
import { toast } from 'sonner';

import {
  EquipmentCategoryForm,
} from '@/features/medical-equipment/components/equipment-category-form';

import {
  createEquipmentCategory,
} from '@/features/medical-equipment/services/equipment-category-service';

import type {
  EquipmentCategoryFormValues,
} from '@/features/medical-equipment/schemas/equipment-category-schema';

export default function NewMedicalEquipmentCategoryPage() {
  const { alert } = useDialog();
  const router = useRouter();

  const handleSubmit = async (
    values: EquipmentCategoryFormValues,
  ) => {
    try {
      await createEquipmentCategory(
        values,
      );

      toast.success('Equipment category created successfully.');

      router.push(
        '/medical-equipment/categories',
      );

      router.refresh();
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Unable to create category.';
      toast.error(msg);
      await alert({
        title: 'Unable to create category',
        description: msg,
        variant: 'danger',
      });
    }
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">

        {/* HEADER */}

        <div className="mb-6">
          <Link
            href="/medical-equipment/categories"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} />

            Back to Categories
          </Link>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Tags size={22} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                Create Equipment Category
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Add a new medical
                equipment category.
              </p>
            </div>
          </div>
        </div>

        {/* FORM */}

        <EquipmentCategoryForm
          mode="create"
          onSubmit={
            handleSubmit
          }
          onCancel={() =>
            router.push(
              '/medical-equipment/categories',
            )
          }
        />
      </div>
    </div>
  );
}