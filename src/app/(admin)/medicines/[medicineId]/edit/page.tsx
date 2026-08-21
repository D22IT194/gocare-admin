"use client";

import { useEffect, useState } from "react";

import { useParams, useRouter } from "next/navigation";

import { AdminPageSkeleton } from "@/components/common/skeleton";
import { MedicineForm } from "@/features/medicines/components/medicine-form";

import { getMedicine } from "@/features/medicines/services/medicine-service";

import type { Medicine } from "@/features/medicines/types/medicine";

export default function EditMedicinePage() {
  const params = useParams();
  const router = useRouter();

  const medicineId = String(params.medicineId ?? "");

  const [medicine, setMedicine] =
    useState<Medicine | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!medicineId) {
      setError("Medicine ID is missing.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadMedicine() {
      try {
        setLoading(true);
        setError(null);

        const data =
          await getMedicine(medicineId);

        if (!cancelled) {
          setMedicine(data);
        }
      } catch (error) {
        console.error(
          "Failed to load medicine:",
          error,
        );

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load medicine.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadMedicine();

    return () => {
      cancelled = true;
    };
  }, [medicineId]);

  if (loading) {
    return <AdminPageSkeleton variant="form" />;
  }

  if (error) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
            <h1 className="text-lg font-semibold text-red-800">
              Unable to load medicine
            </h1>

            <p className="mt-2 text-sm text-red-700">
              {error}
            </p>

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() =>
                  router.back()
                }
                className="rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-50"
              >
                Go back
              </button>

              <button
                type="button"
                onClick={() =>
                  window.location.reload()
                }
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!medicine) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
            <h1 className="text-lg font-semibold text-slate-900">
              Medicine not found
            </h1>

            <p className="mt-2 text-sm text-slate-500">
              The medicine may have been deleted or
              the ID is invalid.
            </p>

            <button
              type="button"
              onClick={() =>
                router.push("/medicines")
              }
              className="mt-5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Back to medicines
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">

        {/* HEADER */}

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Edit medicine
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Update the medicine information.
          </p>
        </div>

        {/* FORM */}

        <MedicineForm
          medicine={medicine}
        />

      </div>
    </div>
  );
}