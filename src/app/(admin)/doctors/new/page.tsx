'use client';

import {
  useEffect,
  useState,
} from 'react';

import {
  useRouter,
} from 'next/navigation';

import {
  toast,
} from 'sonner';

import {
  Stethoscope,
} from 'lucide-react';

import { AdminPageSkeleton } from '@/components/common/skeleton';
import {
  DoctorForm,
} from '@/features/doctors/components/doctor-form';

import {
  createDoctor,
} from '@/features/doctors/services/doctor-service';

import {
  getDoctorSpecialities,
} from '@/features/doctors/services/speciality-service';

import type {
  DoctorSpeciality,
} from '@/features/doctors/specialities/types/speciality';

import {
  getHealthcareFacilities,
} from '@/features/healthcare-facilities/services/healthcare-facility-service';

import type {
  HealthcareFacility,
} from '@/features/healthcare-facilities/types/healthcare-facility';

import type {
  DoctorFormValues,
} from '@/features/doctors/schemas/doctor-schema';

// ============================================================
// PAGE
// ============================================================

export default function NewDoctorPage() {
  const router =
    useRouter();

  // ==========================================================
  // SPECIALITIES
  // ==========================================================

  const [
    specialities,
    setSpecialities,
  ] = useState<
    DoctorSpeciality[]
  >([]);

  const [
    facilities,
    setFacilities,
  ] = useState<HealthcareFacility[]>([]);

  // ==========================================================
  // LOADING
  // ==========================================================

  const [
    loadingSpecialities,
    setLoadingSpecialities,
  ] = useState(true);

  // ==========================================================
  // SUBMITTING
  // ==========================================================

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  // ==========================================================
  // ERROR
  // ==========================================================

  const [
    specialityError,
    setSpecialityError,
  ] = useState<
    string | null
  >(null);

  // ==========================================================
  // LOAD SPECIALITIES
  // ==========================================================

  useEffect(() => {
    let mounted = true;

    async function loadSpecialities() {
      try {
        setLoadingSpecialities(
          true,
        );

        setSpecialityError(
          null,
        );

        const [response, facilityResponse] = await Promise.all([
          getDoctorSpecialities({
            active: true,
            page: 1,
            pageSize: 100,
            sortBy: 'sortOrder',
            sortOrder: 'asc',
          }),
          getHealthcareFacilities({
            active: true,
            page: 1,
            pageSize: 100,
          }),
        ]);

        if (!mounted) {
          return;
        }

        setSpecialities(
          Array.isArray(
            response.data,
          )
            ? response.data
            : [],
        );

        setFacilities(
          Array.isArray(facilityResponse.data)
            ? facilityResponse.data
            : [],
        );
      } catch (error) {
        console.error(
          'Failed to load doctor specialities:',
          error,
        );

        if (!mounted) {
          return;
        }

        setSpecialities([]);

        setSpecialityError(
          error instanceof Error
            ? error.message
            : 'Unable to load doctor specialities.',
        );
      } finally {
        if (mounted) {
          setLoadingSpecialities(
            false,
          );
        }
      }
    }

    void loadSpecialities();

    return () => {
      mounted = false;
    };
  }, []);

  // ==========================================================
  // SUBMIT
  // ==========================================================

  const handleSubmit = async (
    values: DoctorFormValues,
  ) => {
    try {
      setSubmitting(true);

      await createDoctor(
        values,
      );

      toast.success(
        'Doctor created successfully.',
      );

      router.push(
        '/doctors',
      );
    } catch (error) {
      console.error(
        'Create doctor error:',
        error,
      );

      toast.error(
        error instanceof Error
          ? error.message
          : 'Unable to create doctor.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  // ==========================================================
  // LOADING
  // ==========================================================

  if (
    loadingSpecialities
  ) {
    return <AdminPageSkeleton variant="form" />;
  }

  // ==========================================================
  // RENDER
  // ==========================================================

  return (
    <div className="p-4 sm:p-6 lg:p-8">

      <div className="mx-auto max-w-5xl">

        {/* ================================================== */}
        {/* HEADER */}
        {/* ================================================== */}

        <div className="mb-6">

          <div className="flex items-center gap-3">

            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

              <Stethoscope
                size={22}
              />

            </div>

            <div>

              <h1 className="text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
                Add Doctor
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Add a doctor to the GoCare
                healthcare directory.
              </p>

            </div>

          </div>

        </div>

        {/* ================================================== */}
        {/* SPECIALITY ERROR */}
        {/* ================================================== */}

        {specialityError && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3">

            <p className="text-sm font-semibold text-red-700">
              Unable to load specialities
            </p>

            <p className="mt-1 text-xs text-red-600">
              {specialityError}
            </p>

          </div>
        )}

        {/* ================================================== */}
        {/* NO SPECIALITIES */}
        {/* ================================================== */}

        {!specialityError &&
          specialities.length === 0 && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">

              <p className="text-sm font-semibold text-amber-800">
                No active doctor specialities
                found.
              </p>

              <p className="mt-1 text-xs text-amber-700">
                Create and activate at least
                one speciality before adding
                a doctor.
              </p>

            </div>
          )}

        {/* ================================================== */}
        {/* FORM */}
        {/* ================================================== */}

        <DoctorForm
          mode="create"
          specialities={
            specialities
          }
          facilities={
            facilities
          }
          onSubmit={
            handleSubmit
          }
          submitting={
            submitting
          }
          onCancel={() =>
            router.push(
              '/doctors',
            )
          }
        />

      </div>

    </div>
  );
}