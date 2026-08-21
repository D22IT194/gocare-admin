"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

import { AdminPageSkeleton } from "@/components/common/skeleton";

import { FirstAidForm } from "@/features/first-aid/components/first-aid-form";
import { getFirstAid } from "@/features/first-aid/services/first-aid-service";
import type { FirstAid } from "@/features/first-aid/types/first-aid";

export default function EditFirstAidPage() {
  const params = useParams();

  const firstAidId =
    typeof params.firstAidId === "string"
      ? params.firstAidId
      : "";

  const [firstAid, setFirstAid] =
    useState<FirstAid | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useEffect(() => {
    if (!firstAidId) {
      setError("First Aid ID is missing.");
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadFirstAid() {
      try {
        setLoading(true);
        setError(null);

        const data =
          await getFirstAid(firstAidId);

        if (!cancelled) {
          setFirstAid(data);
        }
      } catch (error) {
        console.error(
          "Failed to load first aid:",
          error,
        );

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load first aid.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadFirstAid();

    return () => {
      cancelled = true;
    };
  }, [firstAidId]);

  // ============================================================
  // LOADING
  // ============================================================

  if (loading) {
    return <AdminPageSkeleton variant="form" />;
  }

  // ============================================================
  // ERROR
  // ============================================================

  if (error || !firstAid) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="mb-6">
            <Link
              href="/first-aid"
              className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft size={16} />

              Back to First Aid
            </Link>
          </div>

          <div className="rounded-xl border border-red-200 bg-red-50 p-6">
            <h2 className="text-lg font-semibold text-red-800">
              Unable to load First Aid
            </h2>

            <p className="mt-2 text-sm text-red-700">
              {error ??
                "First Aid record was not found."}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // ============================================================
  // PAGE
  // ============================================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6">
            <Link
              href="/first-aid"
              className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900"
            >
              <ArrowLeft size={16} />
              Back to First Aid
            </Link>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Edit first aid
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Update instructions, images, videos, and recommendations.
            </p>
          </div>

          <FirstAidForm firstAid={firstAid} />
        </div>
    </div>
  );
}