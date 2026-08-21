'use client';

import {
  PackagePlus,
} from 'lucide-react';

import {
  useRouter,
} from 'next/navigation';

import {
  toast,
} from 'sonner';

import {
  EquipmentForm,
} from '@/features/medical-equipment/components/equipment-form';

import {
  createMedicalEquipment,
} from '@/features/medical-equipment/services/medical-equipment-service';

import type {
  MedicalEquipmentFormValues,
} from '@/features/medical-equipment/schemas/medical-equipment-schema';

export default function CreateMedicalEquipmentPage() {
  const router = useRouter();

  // ==========================================================
  // SUBMIT
  // ==========================================================

  const handleSubmit = async (
    values: MedicalEquipmentFormValues,
  ) => {
    try {
      const created = await createMedicalEquipment(values);

      toast.success("Medical equipment created successfully.");

      router.push(`/medical-equipment/${created.id}`);
    } catch (error) {
      console.error(
        'Create medical equipment error:',
        error,
      );

      throw error;
    }
  };

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">

        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="mb-6">
          <button
            type="button"
            onClick={() => router.push("/medical-equipment")}
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            ← Back to medical equipment
          </button>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <PackagePlus size={22} />
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Add medical equipment
              </h1>
              <p className="mt-1 text-sm text-slate-500">
                Product details, image, and affiliate link for GoCare users.
              </p>
            </div>
          </div>
        </div>

        {/* ================================================== */}
        {/* FORM */}
        {/* ================================================== */}

        <EquipmentForm
          mode="create"
          onSubmit={
            handleSubmit
          }
          onCancel={() =>
            router.push(
              '/medical-equipment',
            )
          }
        />

      </div>
    </div>
  );
}