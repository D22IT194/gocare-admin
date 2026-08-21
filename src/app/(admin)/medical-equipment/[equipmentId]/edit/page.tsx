"use client";

import {
  FileEdit,
} from "lucide-react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import {
  useEffect,
  useState,
} from "react";

import { toast } from "sonner";

import { AdminPageSkeleton } from "@/components/common/skeleton";

import {
  EquipmentForm,
} from "@/features/medical-equipment/components/equipment-form";

import {
  getMedicalEquipmentById,
  updateMedicalEquipment,
} from "@/features/medical-equipment/services/medical-equipment-service";

import type {
  MedicalEquipment,
} from "@/features/medical-equipment/types/medical-equipment";

import type {
  MedicalEquipmentFormValues,
} from "@/features/medical-equipment/schemas/medical-equipment-schema";

export default function EditMedicalEquipmentPage() {
  const router = useRouter();

  const params =
    useParams<{
      equipmentId: string;
    }>();

  const equipmentId =
    params?.equipmentId;

  const [
    equipment,
    setEquipment,
  ] = useState<MedicalEquipment | null>(
    null,
  );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] = useState<string | null>(
    null,
  );

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  // ==========================================================
  // LOAD EQUIPMENT
  // ==========================================================

  useEffect(() => {
    let mounted = true;

    async function loadEquipment() {
      if (!equipmentId) {
        if (mounted) {
          setError(
            "Equipment ID is missing.",
          );

          setLoading(false);
        }

        return;
      }

      try {
        setLoading(true);
        setError(null);

        const data =
          await getMedicalEquipmentById(
            equipmentId,
          );

        if (!mounted) {
          return;
        }

        setEquipment(data);
      } catch (error) {
        console.error(
          "Load medical equipment error:",
          error,
        );

        if (!mounted) {
          return;
        }

        setEquipment(null);

        setError(
          error instanceof Error
            ? error.message
            : "Unable to load medical equipment.",
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadEquipment();

    return () => {
      mounted = false;
    };
  }, [
    equipmentId,
  ]);

  // ==========================================================
  // SUBMIT
  // ==========================================================

  const handleSubmit = async (
    values: MedicalEquipmentFormValues,
  ) => {
    if (!equipmentId) {
      throw new Error(
        "Equipment ID is missing.",
      );
    }

    try {
      setSubmitting(true);

      await updateMedicalEquipment(
        equipmentId,
        values,
      );

      toast.success(
        "Medical equipment updated successfully.",
      );

      router.push(
        `/medical-equipment/${equipmentId}`,
      );
    } catch (error) {
      console.error(
        "Update medical equipment error:",
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to update medical equipment.",
      );

      throw error;
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================================
  // LOADING
  // ==========================================================

  if (loading) {
    return <AdminPageSkeleton variant="form" />;
  }

  // ==========================================================
  // ERROR / NOT FOUND
  // ==========================================================

  if (
    error ||
    !equipment
  ) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl">

          <button
            type="button"
            onClick={() =>
              router.push(
                "/medical-equipment",
              )
            }
            className="mb-5 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            ← Back to Medical Equipment
          </button>

          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

            <p className="text-sm font-semibold text-red-700">
              {error ??
                "Medical equipment not found."}
            </p>

            <button
              type="button"
              onClick={() =>
                router.push(
                  "/medical-equipment",
                )
              }
              className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              Back to Medical Equipment
            </button>

          </div>
        </div>
      </div>
    );
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl">

        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <button
              type="button"
              onClick={() =>
                router.push(
                  `/medical-equipment/${equipmentId}`,
                )
              }
              className="mb-3 text-sm font-medium text-slate-500 hover:text-slate-900"
            >
              ← Back to Equipment
            </button>

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <FileEdit size={22} />
              </div>

              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                  Edit Medical Equipment
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Update the information for{" "}
                  <span className="font-medium text-slate-700">
                    {equipment.name}
                  </span>
                  .
                </p>
              </div>

            </div>
          </div>

        </div>

        {/* ================================================== */}
        {/* FORM */}
        {/* ================================================== */}

        <EquipmentForm
          mode="edit"
          initialData={equipment}
          onSubmit={handleSubmit}
          submitting={submitting}
          onCancel={() =>
            router.push(
              `/medical-equipment/${equipmentId}`,
            )
          }
        />

      </div>
    </div>
  );
}