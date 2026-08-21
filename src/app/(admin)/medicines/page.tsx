"use client";

import {
  FolderTree,
  Plus,
  RefreshCw,
} from "lucide-react";

import Link from "next/link";

import { Skeleton } from "@/components/common/skeleton";

import { useCallback, useEffect, useState } from "react";

import { MedicineFilters } from "@/features/medicines/components/medicine-filters";

import { MedicinePagination } from "@/features/medicines/components/medicine-pagination";

import { MedicineTable } from "@/features/medicines/components/medicine-table";

import {
  activateMedicine,
  deactivateMedicine,
  deleteMedicine,
  getMedicines,
} from "@/features/medicines/services/medicine-service";

import { useMedicineCategories } from "@/features/medicines/categories/hooks/use-medicine-categories";
import { useDialog } from "@/components/providers/dialog-provider";

import type { Medicine } from "@/features/medicines/types/medicine";

export default function MedicinesPage() {
  const { confirm, alert } = useDialog();
  /* ============================================================
   * STATE
   * ============================================================ */

  const [medicines, setMedicines] = useState<Medicine[]>([]);

  const [page, setPage] = useState(1);

  const [total, setTotal] = useState(0);

  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");

  const [categoryId, setCategoryId] = useState("");

  const [active, setActive] = useState("");

  const [featured, setFeatured] = useState(false);

  /* ============================================================
   * CATEGORIES
   * ============================================================ */

  const { categories } = useMedicineCategories();

  /* ============================================================
   * LOAD MEDICINES
   * ============================================================ */

  const loadMedicines = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getMedicines({
        search: search.trim() || undefined,

        categoryId: categoryId || undefined,

        active: active === "" ? undefined : active === "true",

        featured: featured ? true : undefined,

        page,
      });

      /*
       * IMPORTANT:
       *
       * getMedicines() converts
       * API response.data
       * into response.items.
       */

      setMedicines(Array.isArray(response.items) ? response.items : []);

      setTotal(response.total ?? 0);

      setTotalPages(response.totalPages ?? 0);
    } catch (error) {
      console.error("Failed to load medicines:", error);

      setError(
        error instanceof Error ? error.message : "Unable to load medicines.",
      );

      setMedicines([]);
      setTotal(0);
      setTotalPages(0);
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, active, featured, page]);

  /* ============================================================
   * INITIAL / FILTER LOAD
   * ============================================================ */

  useEffect(() => {
    loadMedicines();
  }, [loadMedicines]);

  /* ============================================================
   * CLEAR FILTERS
   * ============================================================ */

  function clearFilters() {
    setSearch("");
    setCategoryId("");
    setActive("");
    setFeatured(false);
    setPage(1);
  }

  /* ============================================================
   * ACTIVATE / DEACTIVATE
   * ============================================================ */

  async function handleToggleStatus(medicine: Medicine) {
    const confirmed = await confirm({
      title: medicine.isActive ? "Deactivate medicine" : "Activate medicine",
      description: medicine.isActive
        ? `Deactivate "${medicine.name}"?`
        : `Activate "${medicine.name}"?`,
      confirmLabel: medicine.isActive ? "Deactivate" : "Activate",
      variant: medicine.isActive ? "danger" : "warning",
    });

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(medicine.id);

      if (medicine.isActive) {
        await deactivateMedicine(medicine.id);
      } else {
        await activateMedicine(medicine.id);
      }

      await loadMedicines();
    } catch (error) {
      console.error("Failed to update medicine:", error);

      setError(
        error instanceof Error ? error.message : "Unable to update medicine.",
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleDelete(medicine: Medicine) {
    const confirmed = await confirm({
      title: "Delete medicine",
      description: `Delete "${medicine.name}"? This cannot be undone.`,
      confirmLabel: "Delete",
      variant: "danger",
    });

    if (!confirmed) {
      return;
    }

    try {
      setActionLoadingId(medicine.id);
      await deleteMedicine(medicine.id);
      await loadMedicines();
    } catch (error) {
      console.error("Failed to delete medicine:", error);
      await alert({
        title: "Unable to delete medicine",
        description:
          error instanceof Error
            ? error.message
            : "Unable to delete medicine.",
        variant: "danger",
      });
    } finally {
      setActionLoadingId(null);
    }
  }

  /* ============================================================
   * UI
   * ============================================================ */

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* ======================================================
         * HEADER
         * ====================================================== */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Medicines
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage medicine information, categories and availability.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {/* CATEGORIES */}

<Link
  href="/medicines/categories"
  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
>
  <FolderTree size={17} />
  Categories
</Link>

            {/* REFRESH */}

            <button
              type="button"
              onClick={loadMedicines}
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            {/* ADD MEDICINE */}

            <Link
              href="/medicines/new"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700"
            >
              <Plus size={17} />
              Add medicine
            </Link>
          </div>
        </div>

        {/* ======================================================
         * ERROR
         * ====================================================== */}

        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* ======================================================
         * FILTERS
         * ====================================================== */}

        <MedicineFilters
          search={search}
          categoryId={categoryId}
          active={active}
          featured={featured}
          categories={categories ?? []}
          onSearchChange={(value) => {
            setSearch(value);
            setPage(1);
          }}
          onCategoryChange={(value) => {
            setCategoryId(value);
            setPage(1);
          }}
          onActiveChange={(value) => {
            setActive(value);
            setPage(1);
          }}
          onFeaturedChange={(value) => {
            setFeatured(value);
            setPage(1);
          }}
          onClear={clearFilters}
        />

        {/* ======================================================
         * COUNT
         * ====================================================== */}

        <div className="mb-3 mt-5 text-sm text-slate-500">
          {loading ? (
            <Skeleton className="h-4 w-40" />
          ) : (
            `${total} medicine${total === 1 ? "" : "s"} found`
          )}
        </div>

        {/* ======================================================
         * TABLE
         * ====================================================== */}

        <MedicineTable
          medicines={medicines}
          loading={loading}
          onToggleStatus={handleToggleStatus}
          onDelete={(medicine) => {
            void handleDelete(medicine);
          }}
          actionLoadingId={actionLoadingId}
        />

        {/* ======================================================
         * PAGINATION
         * ====================================================== */}

        {!loading && total > 0 && totalPages > 1 && (
          <MedicinePagination
            page={page}
            totalPages={totalPages}
            total={total}
            pageSize={20}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
}
