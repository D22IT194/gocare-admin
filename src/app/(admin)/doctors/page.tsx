"use client";

import { Plus, Stethoscope } from "lucide-react";

import { useRouter } from "next/navigation";

import { useEffect, useState } from "react";

import { DoctorCard } from "@/features/doctors/components/doctor-card";

import { DoctorEmptyState } from "@/features/doctors/components/doctor-empty-state";

import { DoctorErrorState } from "@/features/doctors/components/doctor-error-state";

import { DoctorFilters } from "@/features/doctors/components/doctor-filters";

import { DoctorLoadingState } from "@/features/doctors/components/doctor-loading-state";

import { DoctorPagination } from "@/features/doctors/components/doctor-pagination";

import { useDoctors } from "@/features/doctors/hooks/use-doctors";

import { useDoctorSpecialities } from "@/features/doctors/hooks/use-doctor-specialities";

import { toast } from "sonner";

import { useDialog } from "@/components/providers/dialog-provider";

// ============================================================
// PAGE
// ============================================================

export default function DoctorsPage() {
  const router = useRouter();
  const { confirm } = useDialog();

  // ==========================================================
  // DOCTORS
  // ==========================================================

  const {
    doctors,

    loading,

    error,

    search,

    setSearch,

    specialityId,

    setSpecialityId,

    active,

    setActive,

    verified,

    setVerified,

    featured,

    setFeatured,

    sponsored,

    setSponsored,

    page,

    setPage,

    pageSize,

    total,

    totalPages,

    actionLoadingId,

    toggleStatus,

    toggleVerification,

    toggleFeatured,

    toggleSponsored,

    remove,

    clearFilters,

    refresh,
  } = useDoctors();

  // ==========================================================
  // SPECIALITIES
  // ==========================================================

  const { specialities, loading: specialitiesLoading } =
    useDoctorSpecialities();

  // ==========================================================
  // INITIAL SPECIALITY LOAD
  // ==========================================================

  const [specialityOptions, setSpecialityOptions] = useState(specialities);

  useEffect(() => {
    if (specialities.length > 0) {
      setSpecialityOptions(specialities);
    }
  }, [specialities]);

  // ==========================================================
  // ACTION WRAPPERS
  // ==========================================================

  const handleToggleStatus = async (doctorId: string) => {
    const doctor = doctors.find((item) => item.id === doctorId);

    if (!doctor) {
      return;
    }

    await toggleStatus(doctor);
  };

  const handleToggleVerification = async (doctorId: string) => {
    const doctor = doctors.find((item) => item.id === doctorId);

    if (!doctor) {
      return;
    }

    await toggleVerification(doctor);
  };

  const handleToggleFeatured = async (doctorId: string) => {
    const doctor = doctors.find((item) => item.id === doctorId);

    if (!doctor) {
      return;
    }

    await toggleFeatured(doctor);
  };

  const handleToggleSponsored = async (doctorId: string) => {
    const doctor = doctors.find((item) => item.id === doctorId);

    if (!doctor) {
      return;
    }

    await toggleSponsored(doctor);
  };

  const handleDelete = async (doctorId: string) => {
    const doctor = doctors.find((item) => item.id === doctorId);

    if (!doctor) {
      return;
    }

    const confirmed = await confirm({
      title: "Delete doctor",
      description: `Delete "${doctor.name}"? This also removes them from assigned healthcare facilities.`,
      confirmLabel: "Delete",
      variant: "danger",
    });

    if (!confirmed) {
      return;
    }

    try {
      await remove(doctor);
      toast.success("Doctor deleted.");
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to delete doctor.",
      );
    }
  };

  // ==========================================================
  // ACTION ERROR NOTIFICATION
  // ==========================================================

  useEffect(() => {
    if (error && !loading) {
      // The main error state is rendered below.
      // Avoid automatically showing toast on every
      // filter request.
    }
  }, [error, loading]);

  // ==========================================================
  // FILTER STATE
  // ==========================================================

  const hasFilters =
    search.trim().length > 0 ||
    specialityId.length > 0 ||
    active !== undefined ||
    verified !== undefined ||
    featured ||
    sponsored;

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl">
        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <Stethoscope size={22} />
              </div>

              <div>
                <h1 className="text-2xl font-bold tracking-tight text-slate-900">
                  Doctors
                </h1>

                <p className="mt-1 text-sm text-slate-500">
                  Manage doctors, verification, promotion and sponsorship.
                </p>
              </div>
            </div>
          </div>

          {/* ================================================= */}
          {/* ADD DOCTOR */}
          {/* ================================================= */}

          <button
            type="button"
            onClick={() => router.push("/doctors/new")}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800"
          >
            <Plus size={17} />
            Add Doctor
          </button>
        </div>

        {/* ================================================== */}
        {/* FILTERS */}
        {/* ================================================== */}

        <div className="mb-6">
          <DoctorFilters
            search={search}
            specialityId={specialityId}
            active={active}
            verified={verified}
            featured={featured}
            sponsored={sponsored}
            specialities={specialityOptions}
            onSearchChange={setSearch}
            onSpecialityChange={setSpecialityId}
            onActiveChange={setActive}
            onVerifiedChange={setVerified}
            onFeaturedChange={setFeatured}
            onSponsoredChange={setSponsored}
            onRefresh={refresh}
            loading={loading || specialitiesLoading}
          />
        </div>

        {/* ================================================== */}
        {/* ERROR */}
        {/* ================================================== */}

        {!loading && error && doctors.length === 0 && (
          <DoctorErrorState message={error} onRetry={refresh} />
        )}

        {/* ================================================== */}
        {/* LOADING */}
        {/* ================================================== */}

        {loading && <DoctorLoadingState />}

        {/* ================================================== */}
        {/* EMPTY */}
        {/* ================================================== */}

        {!loading && !error && doctors.length === 0 && (
          <DoctorEmptyState
            hasFilters={hasFilters}
            onClear={hasFilters ? clearFilters : undefined}
          />
        )}

        {/* ================================================== */}
        {/* DOCTOR GRID */}
        {/* ================================================== */}

        {!loading && doctors.length > 0 && (
          <>
            {/* ============================================ */}
            {/* RESULT SUMMARY */}
            {/* ============================================ */}

            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500">
                  <span className="font-semibold text-slate-800">{total}</span>{" "}
                  doctor
                  {total === 1 ? "" : "s"}
                </p>
              </div>

              {hasFilters && (
                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                  Filters applied
                </span>
              )}
            </div>

            {/* ============================================ */}
            {/* GRID */}
            {/* ============================================ */}

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {doctors.map((doctor) => (
                <DoctorCard
                  key={doctor.id}
                  doctor={doctor}
                  loading={actionLoadingId === doctor.id}
                  onView={() => router.push(`/doctors/${doctor.id}`)}
                  onEdit={() => router.push(`/doctors/${doctor.id}/edit`)}
                  onToggleStatus={() => void handleToggleStatus(doctor.id)}
                  onToggleVerification={() =>
                    void handleToggleVerification(doctor.id)
                  }
                  onToggleFeatured={() => void handleToggleFeatured(doctor.id)}
                  onToggleSponsored={() => void handleToggleSponsored(doctor.id)}
                  onDelete={() => void handleDelete(doctor.id)}
                />
              ))}
            </div>

            {/* ============================================ */}
            {/* PAGINATION */}
            {/* ============================================ */}

            <div className="mt-6">
              <DoctorPagination
                page={page}
                totalPages={totalPages}
                total={total}
                pageSize={pageSize}
                onPageChange={setPage}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
}
