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
  EmergencyCategoryForm,
} from "@/features/emergency/categories/components/emergency-category-form";

import {
  getEmergencyCategory,
} from "@/features/emergency/categories/services/emergency-category-service";

import type {
  EmergencyCategory,
} from "@/features/emergency/categories/types/emergency-category";

export default function EditEmergencyCategoryPage() {
  const params = useParams();
  const router = useRouter();

  const categoryId =
    typeof params.categoryId === "string"
      ? params.categoryId
      : "";

  const [
    category,
    setCategory,
  ] =
    useState<EmergencyCategory | null>(
      null,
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
    if (!categoryId) {
      setError(
        "Category ID is required.",
      );
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function loadCategory() {
      try {
        setLoading(true);
        setError(null);

        const data =
          await getEmergencyCategory(
            categoryId,
          );

        if (cancelled) {
          return;
        }

        if (!data) {
          router.replace(
            "/emergency/categories",
          );
          return;
        }

        setCategory(data);
      } catch (error) {
        console.error(
          "Failed to load emergency category:",
          error,
        );

        if (!cancelled) {
          setError(
            error instanceof Error
              ? error.message
              : "Unable to load emergency category.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadCategory();

    return () => {
      cancelled = true;
    };
  }, [
    categoryId,
    router,
  ]);

  if (loading) {
    return <AdminPageSkeleton variant="form" />;
  }

  if (error || !category) {
    return (
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-5xl">
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
            <h1 className="text-lg font-semibold text-red-800">
              Unable to load category
            </h1>

            <p className="mt-2 text-sm text-red-600">
              {error ??
                "Emergency category not found."}
            </p>

            <Link
              href="/emergency/categories"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
            >
              <ArrowLeft size={16} />
              Back to categories
            </Link>
          </div>
        </div>
      </div>
    );
  }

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

          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Edit emergency category
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Update details, image, and appearance for{" "}
            <span className="font-medium text-slate-700">{category.name}</span>.
          </p>
        </div>

        <EmergencyCategoryForm
          category={category}
        />

      </div>
    </div>
  );
}