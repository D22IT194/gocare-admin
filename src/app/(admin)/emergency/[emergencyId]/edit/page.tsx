"use client";

import {
  useEffect,
  useState,
} from "react";

import Link from "next/link";

import {
  ArrowLeft,
} from "lucide-react";

import {
  useParams,
  useRouter,
} from "next/navigation";

import { AdminPageSkeleton } from "@/components/common/skeleton";
import {
  EmergencyForm,
} from "@/features/emergency/components/emergency-form";

import {
  getEmergencyContact,
} from "@/features/emergency/services/emergency-service";

import {
  getEmergencyCategories,
} from "@/features/emergency/categories/services/emergency-category-service";

import type {
  EmergencyContact,
  EmergencyCategory,
} from "@/features/emergency/types/emergency";

export default function EditEmergencyPage() {
  const params = useParams();
  const router = useRouter();

  const emergencyId =
    typeof params.emergencyId === "string"
      ? params.emergencyId
      : "";

  const [
    emergency,
    setEmergency,
  ] =
    useState<EmergencyContact | null>(
      null,
    );

  const [
    categories,
    setCategories,
  ] =
    useState<EmergencyCategory[]>(
      [],
    );

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    error,
    setError,
  ] =
    useState<string | null>(
      null,
    );

  useEffect(() => {
    if (!emergencyId) {
      setError(
        "Emergency contact ID is required.",
      );

      setLoading(false);

      return;
    }

    let cancelled = false;

    async function loadData() {
      try {
        setLoading(true);
        setError(null);

        const [
          emergencyData,
          categoryResponse,
        ] =
          await Promise.all([
            getEmergencyContact(
              emergencyId,
            ),

            getEmergencyCategories({
              active: true,
            }),
          ]);

        if (cancelled) {
          return;
        }

        if (!emergencyData) {
          router.replace(
            "/emergency",
          );

          return;
        }

        setEmergency(
          emergencyData,
        );

        setCategories(
          Array.isArray(
            categoryResponse.items,
          )
            ? categoryResponse.items
            : [],
        );
      } catch (error) {
        console.error(
          "Failed to load emergency contact:",
          error,
        );

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load emergency contact.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [
    emergencyId,
    router,
  ]);

  if (loading) {
    return <AdminPageSkeleton variant="form" />;
  }

  if (error || !emergency) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <h1 className="text-lg font-semibold text-red-800">
              Unable to load emergency contact
            </h1>

            <p className="mt-2 text-sm text-red-600">
              {error ??
                "Emergency contact not found."}
            </p>

            <Link
              href="/emergency"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              <ArrowLeft size={16} />
              Back to emergency contacts
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">

        <div className="mb-6">
          <Link
            href="/emergency"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
          >
            <ArrowLeft size={16} />

            Back to emergency contacts
          </Link>

          <h1 className="text-2xl font-bold text-slate-900">
            Edit Emergency Contact
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Update emergency service information.
          </p>
        </div>

        <EmergencyForm
          emergency={emergency}
          categories={categories}
        />

      </div>
    </div>
  );
}